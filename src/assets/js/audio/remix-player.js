/**
 * Remix player (Web Audio API) — step sequencer de 16 pasos.
 *
 * Rejilla: 16 pasos = 1 compás de 4/4 en semicorcheas (tiempos fuertes en
 * los pasos 0-4-8-12). Duración de paso = 60 / bpm / stepsPerBeat.
 *
 * Dos tipos de pista (`type` en songs.js):
 *   - 'oneshot': cada paso activo dispara un AudioBufferSourceNode nuevo en el
 *     tiempo exacto del paso. Choke por pista (el disparo nuevo corta el
 *     anterior con un fundido de ~5 ms). El tono no cambia con el tempo.
 *   - 'loop': suena en bucle alineado con el compás desde el play; cada paso
 *     es una puerta (abre o cierra la ganancia con rampas cortas). Con el tempo
 *     cambian velocidad y tono (playbackRate = bpm / remix.bpm), como un sampler.
 *
 * Tempo: setTempo() solo guarda el valor; el scheduler lo aplica en el primer
 * paso aún no programado (re-ancla la rejilla en ese paso, sin deriva) y en ese
 * mismo instante sustituye cada fuente loop por otra con el playbackRate nuevo
 * y el offset exacto de esa posición musical, con un fundido cruzado de 5 ms
 * (mismo audio en fase: el cambio no se oye como salto).
 *
 * API sin DOM en window.App.remixPlayer (la UI la pinta main.js):
 *   load(song) → Promise<state>      play() → Promise<boolean>     stop()
 *   setPad(trackId, step, isOn)      setMuted(trackId, isMuted)
 *   setSolo(trackId, isSolo)         setEffect(trackId, 'reverb'|'delay', isOn)
 *   setFilter(isOn)                  setTempo(bpm) → bpm aplicado
 *   setVolume(0..1)                  shuffle() → { [trackId]: number[] }
 *   getState() → { isPlaying, isLoaded, currentStep, bpm, bpmMin, bpmMax,
 *                  filter, volume, soloTrackId,
 *                  tracks: [{ id, type, pattern, muted, solo,
 *                             effects: { reverb, delay } }] }
 * Eventos (CustomEvent en document): remix:ready, remix:error,
 * remix:step ({ step } 0-based), remix:state.
 *
 * Cadena por pista:
 *   oneshot: source → voice (choke) ─────────┐
 *   loop:    source → voice (fundido) → gate ┴→ level (gain) → mute/solo ─┬→ master
 *                                                    ├→ reverbSend → convolver ─┤
 *                                                    └→ delaySend  → delay(fb) ─┘
 *   master → filter → compressor → destination
 */
(() => {
  'use strict';

  const app = window.App || {};
  window.App = app;

  /* ---------- Configuración ---------- */

  const AAC_PRIMING_FRAMES = 2112;
  const START_DELAY = 0.06;         // s entre la orden de play y el primer paso
  const LOOKAHEAD = 0.1;            // s que se programan por adelantado (≤ 100 ms)
  const SCHEDULER_INTERVAL = 25;    // ms entre pasadas del scheduler
  const GATE_RAMP = 0.004;          // s de rampa de la puerta (anti-clic)
  const CHOKE_FADE = 0.005;         // s de fundido al cortar un one-shot
  const LOOP_XFADE = 0.005;         // s de fundido cruzado al cambiar de tempo
  const STOP_FADE = 0.015;          // s de fundido al parar
  const PARAM_TIME_CONSTANT = 0.012; // s para mute, solo, envíos y volumen
  const DELAY_TIME_CONSTANT = 0.08; // s para seguir el tempo con el delay
  const MASTER_HEADROOM = 0.7;      // margen antes del compresor
  const FILTER_ON_FREQ = 800;
  const FILTER_OFF_FREQ = 20000;
  const FILTER_Q = 0.8;
  const FILTER_SWEEP = 0.6;         // s del barrido del filtro
  const DELAY_FEEDBACK = 0.35;
  const DELAY_RETURN = 0.5;
  const REVERB_RETURN = 0.6;
  const REVERB_SECONDS = 2.4;
  const REVERB_DECAY = 3;
  const SHUFFLE_PROBABILITY = 0.3;
  const SHUFFLE_KICK_EXTRA = 0.12;  // probabilidad de golpes extra del bombo
  const DEFAULT_STEPS = 16;
  const DEFAULT_STEPS_PER_BEAT = 4;
  const DEFAULT_TEMPO_RANGE = 0.2;  // ±20 % si songs.js no trae bpmMin/bpmMax

  const MESSAGES = {
    unsupported: 'Tu navegador no permite reproducir el remix (no tiene Web Audio). Prueba con una versión reciente de Chrome, Firefox, Safari o Edge.',
    'no-remix': 'Esta canción todavía no tiene remix disponible.',
    'file-protocol': 'Para escuchar el remix abre la web desde un servidor (GitHub Pages o Live Server en local).',
    network: 'No se han podido cargar los sonidos del remix. Revisa la conexión y recarga la página.',
    decode: 'No se han podido descodificar los sonidos del remix en este navegador.'
  };

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const OfflineContextClass = window.OfflineAudioContext || window.webkitOfflineAudioContext;

  /* ---------- Estado del módulo ---------- */

  const state = {
    remix: null,
    tracks: [],          // ver createTrack()
    isLoaded: false,
    isPlaying: false,
    isStarting: false,
    filter: false,
    volume: 1,
    steps: DEFAULT_STEPS,
    stepsPerBeat: DEFAULT_STEPS_PER_BEAT,
    baseBpm: 120,        // tempo original de los samples (remix.bpm)
    bpm: 120,            // tempo pedido
    bpmMin: 60,
    bpmMax: 200,
    soloTrackId: null,
    loadToken: 0,
    // transporte
    appliedBpm: 120,     // tempo con el que se programan los pasos
    stepDuration: 0.125,
    anchorTime: 0,       // tiempo del paso anchorStep (se re-ancla al cambiar el tempo)
    anchorStep: 0,
    nextStepIndex: 0,    // contador global de pasos desde el play
    schedulerTimer: null,
    rafId: null,
    stepQueue: [],
    currentStep: null
  };

  let ctx = null;
  let bus = null; // nodos globales del contexto actual

  /* ---------- Utilidades ---------- */

  const emit = (name, detail) => {
    document.dispatchEvent(new CustomEvent(name, { detail }));
  };

  const getState = () => ({
    isPlaying: state.isPlaying,
    isLoaded: state.isLoaded,
    currentStep: state.currentStep,
    bpm: state.bpm,
    bpmMin: state.bpmMin,
    bpmMax: state.bpmMax,
    filter: state.filter,
    volume: state.volume,
    soloTrackId: state.soloTrackId,
    tracks: state.tracks.map((track) => ({
      id: track.id,
      type: track.type,
      pattern: track.pattern.slice(),
      muted: track.muted,
      solo: track.id === state.soloTrackId,
      effects: { reverb: track.effects.reverb, delay: track.effects.delay }
    }))
  });

  const emitState = () => emit('remix:state', getState());

  // `messageKey` permite un texto distinto sin salir de los `reason` acordados.
  const createError = (reason, cause, messageKey = reason) => {
    const error = new Error(MESSAGES[messageKey] || MESSAGES.network);
    error.reason = reason;
    if (cause) {
      error.cause = cause;
    }
    return error;
  };

  const findTrack = (trackId) => state.tracks.find((track) => track.id === trackId);

  const isValidStep = (step) => Number.isInteger(step) && step >= 0 && step < state.steps;

  const toNumber = (value, fallback) => {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : fallback;
  };

  const clampBpm = (bpm) => Math.min(state.bpmMax, Math.max(state.bpmMin, bpm));

  const getStepDuration = (bpm) => 60 / bpm / state.stepsPerBeat;

  const setParam = (param, value) => {
    if (!ctx) {
      return;
    }
    param.setTargetAtTime(value, ctx.currentTime, PARAM_TIME_CONSTANT);
  };

  // Mute propio + solo exclusivo. La pista en solo suena aunque tenga su mute
  // activado; su `muted` se conserva y vuelve a aplicarse al quitar el solo.
  const isAudible = (track) => (state.soloTrackId
    ? track.id === state.soloTrackId
    : !track.muted);

  const applyAudibility = () => {
    state.tracks.forEach((track) => {
      if (track.nodes) {
        setParam(track.nodes.mute.gain, isAudible(track) ? 1 : 0);
      }
    });
  };

  /* ---------- Carga y decodificación ---------- */

  // Decodifica sin AudioContext de salida (no requiere gesto del usuario).
  // Se decodifica a la frecuencia de los datos (44,1 kHz): los frames de
  // songs.js se pueden comparar directamente. El AudioContext de reproducción
  // (44,1 o 48 kHz) remuestrea el buffer al reproducirlo.
  let decoder = null;
  const getDecoder = (sampleRate) => {
    if (!decoder || decoder.sampleRate !== sampleRate) {
      decoder = new OfflineContextClass(2, 1, sampleRate);
    }
    return decoder;
  };

  const decode = (arrayBuffer, sampleRate) => new Promise((resolve, reject) => {
    // Safari antiguo solo admite la forma con callbacks.
    const result = getDecoder(sampleRate).decodeAudioData(arrayBuffer, resolve, reject);
    if (result && typeof result.then === 'function') {
      result.then(resolve, reject);
    }
  });

  // Único punto de carga de samples: fetch + decodeAudioData.
  const loadSample = (url, sampleRate) => fetch(url)
    .catch((cause) => {
      throw createError(window.location.protocol === 'file:' ? 'file-protocol' : 'network', cause);
    })
    .then((response) => {
      if (!response.ok) {
        throw createError('network', new Error(`HTTP ${response.status} en ${url}`));
      }
      return response.arrayBuffer();
    })
    .then((arrayBuffer) => decode(arrayBuffer, sampleRate).catch((cause) => {
      throw createError('decode', cause);
    }));

  // Inicio y fin exactos del audio útil. Los .m4a (AAC) pueden traer 2112
  // muestras de priming que algunos navegadores no recortan; el relleno final
  // (< 1024 muestras) nunca supera al priming, así que sirve de umbral. Los
  // .wav no tienen retardo: start = 0.
  const getSamplePoints = (buffer, frames, sampleRate) => {
    if (!frames) {
      return { start: 0, end: buffer.duration };
    }
    const expected = frames / sampleRate;
    const extra = buffer.duration - expected;
    const hasPriming = extra >= (AAC_PRIMING_FRAMES - 64) / sampleRate;
    const start = hasPriming ? AAC_PRIMING_FRAMES / sampleRate : 0;
    let end = start + expected;

    if (end > buffer.duration) {
      console.warn(`[remix-player] Sample más corto de lo esperado (${buffer.duration.toFixed(4)} s < ${expected.toFixed(4)} s).`);
      end = buffer.duration;
    }
    return { start, end };
  };

  const normalizePattern = (pattern, steps) => Array.from({ length: steps }, (_, i) => (pattern && pattern[i] ? 1 : 0));

  const createTrack = (data, buffer, remix, steps) => {
    const sampleRate = remix.sampleRate || 44100;
    const { start, end } = getSamplePoints(buffer, data.frames || (data.type === 'oneshot' ? 0 : remix.loopFrames), sampleRate);
    return {
      id: data.id,
      group: data.group || data.id,
      type: data.type === 'oneshot' ? 'oneshot' : 'loop',
      gain: Number.isFinite(Number(data.gain)) ? Math.max(0, Number(data.gain)) : 1,
      buffer,
      start,             // s dentro del buffer donde empieza el audio útil
      end,               // s donde acaba (loopEnd en los loops)
      pattern: normalizePattern(data.pattern, steps),
      muted: Boolean(data.muted),
      effects: { reverb: false, delay: false },
      nodes: null,
      loopVoice: null,   // loop: { source, fade }
      voices: [],        // oneshot: voces activas { source, fade, startTime }
      lastGate: 0
    };
  };

  const load = (song) => {
    const remix = song && song.remix ? song.remix : song;
    const token = state.loadToken + 1;
    state.loadToken = token;

    stop();
    disconnectTracks();
    state.isLoaded = false;
    state.tracks = [];
    state.remix = null;
    state.soloTrackId = null;

    const fail = (error) => {
      if (token === state.loadToken) {
        emit('remix:error', { reason: error.reason || 'network', message: error.message });
        emitState();
      }
      return Promise.reject(error);
    };

    if (!AudioContextClass || !OfflineContextClass || typeof fetch !== 'function') {
      return fail(createError('unsupported'));
    }
    if (!remix || !remix.enabled || !Array.isArray(remix.tracks) || !remix.tracks.length) {
      return fail(createError('unsupported', null, 'no-remix'));
    }

    // El tempo y su rango se conocen ya: setTempo() funciona durante la carga.
    const baseBpm = toNumber(remix.bpm, 120);
    state.baseBpm = baseBpm;
    state.bpmMin = toNumber(remix.bpmMin, Math.round(baseBpm * (1 - DEFAULT_TEMPO_RANGE)));
    state.bpmMax = Math.max(state.bpmMin, toNumber(remix.bpmMax, Math.round(baseBpm * (1 + DEFAULT_TEMPO_RANGE))));
    state.bpm = clampBpm(baseBpm);
    state.stepsPerBeat = toNumber(remix.stepsPerBeat, DEFAULT_STEPS_PER_BEAT);

    const sampleRate = remix.sampleRate || 44100;
    const steps = remix.steps || DEFAULT_STEPS;
    const basePath = remix.samplesPath || '';

    return Promise.all(remix.tracks.map((track) => loadSample(basePath + track.file, sampleRate)
      .then((buffer) => createTrack(track, buffer, remix, steps))))
      .then((tracks) => {
        if (token !== state.loadToken) {
          return getState(); // se pidió otra carga mientras tanto
        }
        state.remix = remix;
        state.tracks = tracks;
        state.steps = steps;
        state.isLoaded = true;
        emit('remix:ready', getState());
        emitState();
        return getState();
      })
      .catch(fail);
  };

  /* ---------- Grafo de audio ---------- */

  const createImpulse = () => {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * REVERB_SECONDS);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, REVERB_DECAY);
      }
    }
    return impulse;
  };

  // Corchea con puntillo al tempo actual.
  const getDelayTime = (bpm) => (60 / bpm) * 0.75;

  const buildBus = () => {
    const master = ctx.createGain();
    master.gain.value = state.volume * MASTER_HEADROOM;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = FILTER_Q;
    filter.frequency.value = state.filter ? FILTER_ON_FREQ : Math.min(FILTER_OFF_FREQ, ctx.sampleRate / 2);

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.knee.value = 6;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.2;

    master.connect(filter);
    filter.connect(compressor);
    compressor.connect(ctx.destination);

    const convolver = ctx.createConvolver();
    convolver.buffer = createImpulse();
    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = REVERB_RETURN;
    convolver.connect(reverbReturn);
    reverbReturn.connect(master);

    const delay = ctx.createDelay(2);
    delay.delayTime.value = getDelayTime(state.bpm);
    const feedback = ctx.createGain();
    feedback.gain.value = DELAY_FEEDBACK;
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = 'lowpass';
    delayTone.frequency.value = 4500;
    const delayReturn = ctx.createGain();
    delayReturn.gain.value = DELAY_RETURN;
    delay.connect(delayTone);
    delayTone.connect(feedback);
    feedback.connect(delay);
    delayTone.connect(delayReturn);
    delayReturn.connect(master);

    return { master, filter, compressor, convolver, delay };
  };

  const buildTrackNodes = (track) => {
    const level = ctx.createGain();
    level.gain.value = track.gain;
    const mute = ctx.createGain();
    mute.gain.value = isAudible(track) ? 1 : 0;
    const reverbSend = ctx.createGain();
    reverbSend.gain.value = track.effects.reverb ? 1 : 0;
    const delaySend = ctx.createGain();
    delaySend.gain.value = track.effects.delay ? 1 : 0;

    level.connect(mute);
    mute.connect(bus.master);
    mute.connect(reverbSend);
    mute.connect(delaySend);
    reverbSend.connect(bus.convolver);
    delaySend.connect(bus.delay);

    const nodes = { level, mute, reverbSend, delaySend };
    if (track.type === 'loop') {
      nodes.gate = ctx.createGain();
      nodes.gate.gain.value = 0;
      nodes.gate.connect(level);
    }
    return nodes;
  };

  const ensureGraph = () => {
    if (!bus) {
      bus = buildBus();
    }
    state.tracks.forEach((track) => {
      if (!track.nodes) {
        track.nodes = buildTrackNodes(track);
      }
    });
  };

  const disconnectTracks = () => {
    state.tracks.forEach((track) => {
      if (track.nodes) {
        Object.values(track.nodes).forEach((node) => node.disconnect());
        track.nodes = null;
      }
    });
  };

  // Crea (o reanuda) el AudioContext. Debe llamarse dentro de un gesto.
  const ensureContext = () => {
    if (!ctx || ctx.state === 'closed') {
      ctx = new AudioContextClass({ latencyHint: 'interactive' });
      bus = null;
      state.tracks.forEach((track) => {
        track.nodes = null;
      });
    }
    const resumed = ctx.state === 'suspended' ? ctx.resume() : null;
    return resumed && typeof resumed.then === 'function' ? resumed : Promise.resolve();
  };

  /* ---------- Voces ---------- */

  const stopSource = (source, when) => {
    try {
      source.stop(when);
    } catch (error) {
      // la fuente ya estaba parada
    }
  };

  // Corta una voz con un fundido que termina en `time`.
  const fadeOutVoice = (voice, time, fade) => {
    const from = Math.max(voice.startTime, time - fade, ctx.currentTime);
    const end = Math.max(from + 0.001, time);
    voice.fade.gain.cancelScheduledValues(from);
    voice.fade.gain.setValueAtTime(1, from);
    voice.fade.gain.linearRampToValueAtTime(0, end);
    stopSource(voice.source, end + 0.005);
  };

  // One-shot: voz nueva en el tiempo exacto del paso, choke de la anterior.
  const triggerOneShot = (track, time) => {
    track.voices.forEach((voice) => fadeOutVoice(voice, time, CHOKE_FADE));

    const source = ctx.createBufferSource();
    source.buffer = track.buffer;
    const fade = ctx.createGain();
    source.connect(fade);
    fade.connect(track.nodes.level);
    source.start(time, track.start, track.end - track.start);

    const voice = { source, fade, startTime: time };
    track.voices = [voice];
    source.onended = () => {
      fade.disconnect();
      track.voices = track.voices.filter((item) => item !== voice);
    };
  };

  // Offset (s dentro del buffer) que corresponde al paso global `stepIndex`.
  // El loop está grabado a baseBpm: cada paso ocupa 60/baseBpm/stepsPerBeat s
  // del buffer, sea cual sea el tempo actual.
  const getLoopOffset = (track, stepIndex) => {
    const loopLength = track.end - track.start;
    const position = (stepIndex * getStepDuration(state.baseBpm)) % loopLength;
    return track.start + position;
  };

  // Arranca (o sustituye) la fuente loop en `time` (= inicio del paso
  // `stepIndex`) con el playbackRate del tempo aplicado.
  const startLoopVoice = (track, stepIndex, time, crossfade) => {
    const source = ctx.createBufferSource();
    source.buffer = track.buffer;
    source.loop = true;
    source.loopStart = track.start;
    source.loopEnd = track.end;
    source.playbackRate.value = state.appliedBpm / state.baseBpm;
    const fade = ctx.createGain();
    source.connect(fade);
    fade.connect(track.nodes.gate);

    const previous = track.loopVoice;
    if (crossfade && previous) {
      fade.gain.setValueAtTime(0, time);
      fade.gain.linearRampToValueAtTime(1, time + LOOP_XFADE);
      previous.fade.gain.setValueAtTime(1, time);
      previous.fade.gain.linearRampToValueAtTime(0, time + LOOP_XFADE);
      stopSource(previous.source, time + LOOP_XFADE + 0.005);
      previous.source.onended = () => previous.fade.disconnect();
    }
    source.start(time, getLoopOffset(track, stepIndex));
    track.loopVoice = { source, fade, startTime: time };
  };

  /* ---------- Scheduler (lookahead) ---------- */

  const getStepTime = (stepIndex) => state.anchorTime + (stepIndex - state.anchorStep) * state.stepDuration;

  // Cambio de tempo pendiente: se aplica en el paso `stepIndex` (aún no
  // programado). La rejilla se re-ancla ahí (sin deriva) y los loops cambian
  // de velocidad exactamente en ese límite de paso, en fase con el compás.
  const applyTempoAt = (stepIndex) => {
    const time = getStepTime(stepIndex);
    state.anchorTime = time;
    state.anchorStep = stepIndex;
    state.appliedBpm = state.bpm;
    state.stepDuration = getStepDuration(state.appliedBpm);
    state.tracks.forEach((track) => {
      if (track.type === 'loop') {
        startLoopVoice(track, stepIndex, time, true);
      }
    });
    if (bus) {
      bus.delay.delayTime.setTargetAtTime(getDelayTime(state.appliedBpm), time, DELAY_TIME_CONSTANT);
    }
  };

  const scheduleGate = (track, step, time) => {
    const value = track.pattern[step] ? 1 : 0;
    if (value === track.lastGate) {
      return;
    }
    const gain = track.nodes.gate.gain;
    // La rampa termina justo en el límite del paso.
    gain.setValueAtTime(track.lastGate, Math.max(0, time - GATE_RAMP));
    gain.linearRampToValueAtTime(value, time);
    track.lastGate = value;
  };

  const scheduleStep = (stepIndex, time) => {
    const step = stepIndex % state.steps;
    state.tracks.forEach((track) => {
      if (track.type === 'loop') {
        scheduleGate(track, step, time);
      } else if (track.pattern[step]) {
        triggerOneShot(track, time);
      }
    });
    state.stepQueue.push({ step, time });
  };

  const schedule = () => {
    const horizon = ctx.currentTime + LOOKAHEAD;
    while (getStepTime(state.nextStepIndex) < horizon) {
      if (state.bpm !== state.appliedBpm) {
        applyTempoAt(state.nextStepIndex);
      }
      scheduleStep(state.nextStepIndex, getStepTime(state.nextStepIndex));
      state.nextStepIndex += 1;
    }
  };

  const runScheduler = () => {
    if (!state.isPlaying || !ctx) {
      return;
    }
    schedule();
    state.schedulerTimer = window.setTimeout(runScheduler, SCHEDULER_INTERVAL);
  };

  // Emite remix:step cuando el paso suena de verdad (según ctx.currentTime).
  const drawLoop = () => {
    if (!state.isPlaying || !ctx) {
      return;
    }
    const latency = ctx.outputLatency || ctx.baseLatency || 0;
    const now = ctx.currentTime - latency;
    let due = null;
    while (state.stepQueue.length && state.stepQueue[0].time <= now) {
      due = state.stepQueue.shift();
    }
    if (due && due.step !== state.currentStep) {
      state.currentStep = due.step;
      emit('remix:step', { step: due.step });
    }
    state.rafId = window.requestAnimationFrame(drawLoop);
  };

  /* ---------- Transporte ---------- */

  const startTransport = () => {
    ensureGraph();
    const startTime = ctx.currentTime + START_DELAY;

    state.appliedBpm = state.bpm;
    state.stepDuration = getStepDuration(state.appliedBpm);
    state.anchorTime = startTime;
    state.anchorStep = 0;
    state.nextStepIndex = 0;
    state.stepQueue = [];
    state.currentStep = null;
    bus.delay.delayTime.setValueAtTime(getDelayTime(state.appliedBpm), ctx.currentTime);

    state.tracks.forEach((track) => {
      track.voices = [];
      track.loopVoice = null;
      track.lastGate = 0;
      if (track.type === 'loop') {
        const gain = track.nodes.gate.gain;
        gain.cancelScheduledValues(0);
        gain.setValueAtTime(0, ctx.currentTime);
        // Todas las fuentes loop con el mismo startTime: en fase con el compás.
        startLoopVoice(track, 0, startTime, false);
      }
    });

    state.isPlaying = true;
    runScheduler();
    state.rafId = window.requestAnimationFrame(drawLoop);
  };

  const play = () => {
    if (!state.isLoaded || state.isPlaying || state.isStarting) {
      return Promise.resolve(state.isPlaying);
    }
    state.isStarting = true;
    let resumed;
    try {
      resumed = ensureContext(); // síncrono dentro del gesto del usuario
    } catch (cause) {
      state.isStarting = false;
      const error = createError('unsupported', cause);
      emit('remix:error', { reason: error.reason, message: error.message });
      return Promise.resolve(false);
    }
    return resumed.then(() => {
      if (!state.isStarting) {
        return false; // se llamó a stop() mientras se reanudaba
      }
      state.isStarting = false;
      startTransport();
      emitState();
      return true;
    }).catch((cause) => {
      state.isStarting = false;
      console.warn('[remix-player] No se pudo iniciar el audio.', cause);
      emitState();
      return false;
    });
  };

  const stop = () => {
    state.isStarting = false;
    if (!state.isPlaying) {
      return;
    }
    state.isPlaying = false;
    window.clearTimeout(state.schedulerTimer);
    window.cancelAnimationFrame(state.rafId);
    state.schedulerTimer = null;
    state.rafId = null;
    state.stepQueue = [];
    state.currentStep = null;

    if (ctx && ctx.state !== 'closed') {
      const now = ctx.currentTime;
      state.tracks.forEach((track) => {
        const voices = track.loopVoice ? track.voices.concat(track.loopVoice) : track.voices;
        voices.forEach((voice) => {
          const gain = voice.fade.gain;
          gain.cancelScheduledValues(now);
          gain.setValueAtTime(gain.value, now);
          gain.linearRampToValueAtTime(0, now + STOP_FADE);
          stopSource(voice.source, now + STOP_FADE + 0.005);
        });
        if (track.nodes && track.nodes.gate) {
          track.nodes.gate.gain.cancelScheduledValues(now + STOP_FADE + 0.01);
        }
        track.voices = [];
        track.loopVoice = null;
        track.lastGate = 0;
      });
    }
    emitState();
  };

  /* ---------- Controles ---------- */

  const setPad = (trackId, step, isOn) => {
    const track = findTrack(trackId);
    if (!track || !isValidStep(step)) {
      return false;
    }
    // Se aplica desde el siguiente paso aún no programado (≤ LOOKAHEAD).
    track.pattern[step] = isOn ? 1 : 0;
    emitState();
    return true;
  };

  const setMuted = (trackId, isMuted) => {
    const track = findTrack(trackId);
    if (!track) {
      return false;
    }
    track.muted = Boolean(isMuted);
    applyAudibility();
    emitState();
    return true;
  };

  // Solo exclusivo: activar mueve el solo a esta pista; desactivarlo (solo si
  // es la pista en solo) devuelve cada pista a su mute propio.
  const setSolo = (trackId, isSolo) => {
    const track = findTrack(trackId);
    if (!track) {
      return false;
    }
    if (isSolo) {
      state.soloTrackId = track.id;
    } else if (state.soloTrackId === track.id) {
      state.soloTrackId = null;
    }
    applyAudibility();
    emitState();
    return true;
  };

  const setEffect = (trackId, effect, isOn) => {
    const track = findTrack(trackId);
    if (!track || (effect !== 'reverb' && effect !== 'delay')) {
      return false;
    }
    track.effects[effect] = Boolean(isOn);
    if (track.nodes) {
      const send = effect === 'reverb' ? track.nodes.reverbSend : track.nodes.delaySend;
      setParam(send.gain, track.effects[effect] ? 1 : 0);
    }
    emitState();
    return true;
  };

  const setFilter = (isOn) => {
    state.filter = Boolean(isOn);
    if (ctx && bus) {
      const frequency = bus.filter.frequency;
      const now = ctx.currentTime;
      const target = state.filter ? FILTER_ON_FREQ : Math.min(FILTER_OFF_FREQ, ctx.sampleRate / 2);
      frequency.cancelScheduledValues(now);
      frequency.setValueAtTime(Math.max(frequency.value, 20), now);
      frequency.exponentialRampToValueAtTime(target, now + FILTER_SWEEP);
    }
    emitState();
    return state.filter;
  };

  // Guarda el tempo pedido (acotado a [bpmMin, bpmMax]); si está sonando, el
  // scheduler lo aplica en el siguiente paso no programado.
  const setTempo = (bpm) => {
    const value = Number(bpm);
    if (!Number.isFinite(value)) {
      return state.bpm;
    }
    const next = clampBpm(value);
    if (next !== state.bpm) {
      state.bpm = next;
      if (!state.isPlaying && ctx && bus) {
        bus.delay.delayTime.setTargetAtTime(getDelayTime(next), ctx.currentTime, DELAY_TIME_CONSTANT);
      }
      emitState();
    }
    return state.bpm;
  };

  const setVolume = (value) => {
    const volume = Math.min(1, Math.max(0, Number(value) || 0));
    state.volume = volume;
    if (bus) {
      setParam(bus.master.gain, volume * MASTER_HEADROOM);
    }
    emitState();
    return volume;
  };

  // Baraja los one-shots. El bombo (group 'kick') mantiene los tiempos fuertes
  // (pasos 0-4-8-12) y solo gana algún golpe extra. Los loops no se tocan: su
  // patrón es una puerta y se devuelve tal cual.
  const shuffle = () => {
    const result = {};
    state.tracks.forEach((track) => {
      if (track.type === 'oneshot') {
        if (track.group === 'kick') {
          track.pattern = Array.from({ length: state.steps }, (_, i) => (
            i % state.stepsPerBeat === 0 || Math.random() < SHUFFLE_KICK_EXTRA ? 1 : 0
          ));
        } else {
          track.pattern = Array.from({ length: state.steps }, () => (Math.random() < SHUFFLE_PROBABILITY ? 1 : 0));
        }
      }
      result[track.id] = track.pattern.slice();
    });
    emitState();
    return result;
  };

  /* ---------- Ciclo de vida de la página ---------- */

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      stop();
    }
  });

  window.addEventListener('pagehide', () => {
    stop();
    if (ctx && ctx.state !== 'closed') {
      ctx.close();
    }
    disconnectTracks();
    ctx = null;
    bus = null;
  });

  app.remixPlayer = Object.freeze({
    load,
    play,
    stop,
    setPad,
    setMuted,
    setSolo,
    setEffect,
    setFilter,
    setTempo,
    setVolume,
    shuffle,
    getState
  });
})();
