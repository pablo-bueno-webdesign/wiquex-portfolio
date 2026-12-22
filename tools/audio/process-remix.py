#!/usr/bin/env python3
"""
Procesa los samples de un remix para el step sequencer (agente audio-fixer).

Uso (con un entorno que tenga numpy y scipy; ejecutar con -I):
    python -I tools/audio/process-remix.py --config tools/audio/config/<slug>.json
    python -I tools/audio/process-remix.py --help

Toda la configuración de la canción (slug, tempo, rango, rejilla y pistas) está
en un JSON por canción (`tools/audio/config/<slug>.json`). Las rutas se derivan
del slug y de la raíz del proyecto, y se pueden cambiar con argumentos:
  --src         WAV originales (PCM 16 bit) — no se modifican.
                Por defecto source-audio/<slug>/
  --processed   WAV intermedios (one-shots recortados y loops sin DC).
                Por defecto source-audio/<slug>/processed/
  --out         archivos servidos: one-shots <id>.wav (16 bit) y loops <id>.m4a.
                Por defecto src/assets/audio/<slug>/
  --summary     resultado del análisis (lo lee update-remix-data.py y el informe).
                Por defecto <processed>/summary.json
--bpm, --bpm-min, --bpm-max, --steps y --steps-per-beat sustituyen a los del JSON.

Claves del JSON (valores de Free Your Mind entre paréntesis):
  slug (free-your-mind), sampleRate (44100), bpm nominal (126),
  bpmMin / bpmMax del control de tempo (100 / 150; si faltan, ±20 % del bpm),
  steps por compás (16), stepsPerBeat (4: semicorcheas),
  tracks: [{id, type: oneshot|loop, max (s, one-shots), pitched,
            echo_guard?, exclude_steps?, note?}]
Rejilla: paso = sampleRate·60 / (bpm·stepsPerBeat) muestras (5250) y
compás = paso · steps (84000). El paso debe ser un número entero de muestras.

Qué hace por pista:
  1. Quita el offset DC (media de cada canal en todo el archivo).
  2. Detecta ataques con flujo espectral (log-magnitud, ventana 512, salto 64),
     umbral 35 % del máximo de la pista y descarta golpes fantasma cuyo pico sea
     < 10 % (-20 dB) del golpe más fuerte. Cada ataque se afina a la muestra
     y se cuantiza al paso más cercano.
  3. Patrón por defecto: posiciones de los ataques plegadas a un compás
     (paso mod steps). Pistas loop: todos los pasos activos (puerta).
  4. One-shots: elige el golpe más limpio (menor cola previa, más espacio
     libre hasta el siguiente golpe, intensidad cercana a la mediana), lo
     recorta desde el paso por cero anterior al ataque hasta que la cola cae
     bajo -60 dBFS (tras normalizar) o hasta el siguiente golpe / máximo,
     fade-in 0,5 ms y fade-out 10 ms (20 ms si se corta con cola audible),
     mono si la correlación L/R > 0,99, normaliza a -1 dBFS y calcula
     gain = pico original / pico normalizado (conserva el balance original).
  5. Loops: conserva la duración exacta (múltiplo de compás), solo quita DC
     si |DC| > 0,0005, y codifica a AAC .m4a con afconvert (192 kbps).
  6. Tono por golpe (pistas melódicas): fundamental por autocorrelación en la
     parte estable de cada nota (desde +40 ms) → nota MIDI.
  7. Tempo: regresión lineal ataque (muestra) ↔ paso sobre los ataques
     claros de los one-shots (flujo > 0,6 y desviación < 10 ms). Avisa si el
     tempo medido se aleja más de un 1 % del nominal.
  Opción por pista 'echo_guard': corta antes del primer eco de un delay grabado.
"""
import argparse
import json
import os
import subprocess
import sys
import wave
from fractions import Fraction

import numpy as np
from scipy.signal import find_peaks

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Rejilla: se fijan en configure() a partir del JSON de la canción.
SR = 44100
STEP = None  # muestras por paso (5250 a 126 BPM en semicorcheas)
BAR = None  # muestras por compás (84000)
STEPS = None  # pasos por compás (16)

PEAK_TARGET = 10 ** (-1 / 20)  # -1 dBFS
TAIL_DBFS = -60.0
FLUX_THRESHOLD = 0.35
GHOST_THRESHOLD = 0.10
TEMPO_TOLERANCE = 0.01  # aviso si el tempo medido difiere > 1 % del nominal
FADE_IN = None
FADE_OUT_CLEAN = None
FADE_OUT_CUT = None

NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def load_wav(path):
    with wave.open(path) as w:
        assert w.getsampwidth() == 2 and w.getframerate() == SR, (path, 'se espera PCM 16 bit a %d Hz' % SR)
        ch = w.getnchannels()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2')
    return data.reshape(-1, ch).astype(np.float64) / 32768.0


def save_wav(path, x):
    if x.ndim == 1:
        x = x[:, None]
    pcm = np.clip(np.round(x * 32767.0), -32768, 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(x.shape[1])
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def note_name(freq):
    midi = 69 + 12 * np.log2(freq / 440.0)
    r = int(round(midi))
    return '%s%d%+.0fc' % (NOTE_NAMES[r % 12], r // 12 - 1, (midi - r) * 100), r


def spectral_flux(mono, win=512, hop=64, pad=2048):
    sig = np.r_[np.zeros(pad), mono]
    nf = (len(sig) - win) // hop
    idx = np.arange(win)[None, :] + hop * np.arange(nf)[:, None]
    spec = np.abs(np.fft.rfft(sig[idx] * np.hanning(win), axis=1))
    logs = np.log1p(1000 * spec)
    flux = np.r_[0, np.maximum(logs[1:] - logs[:-1], 0).sum(1)]
    centers = idx[:, 0] + win // 2 - pad  # muestra (en la señal original) del centro de la ventana
    return flux, centers


def refine_attack(env, approx):
    """Primer punto del transitorio cerca de approx (muestra)."""
    lo = max(0, approx - 1024)
    hi = min(len(env), approx + 1024)
    pre = env[max(0, lo - 512):lo].max() if lo > 0 else 0.0
    local_peak = env[lo:min(len(env), approx + 2048)].max()
    thr = pre * 1.5 + 0.03 * local_peak
    above = np.nonzero(env[lo:hi] > thr)[0]
    att = lo + (above[0] if len(above) else approx - lo)
    return int(att)


def zero_cross_before(mono, i, maxback=64):
    j0 = max(1, i - maxback)
    seg = mono[j0 - 1:i + 1]
    zc = np.nonzero(np.signbit(seg[:-1]) != np.signbit(seg[1:]))[0]
    return int(j0 - 1 + zc[-1] + 1) if len(zc) else i


def detect_onsets(x):
    mono = x.mean(1)
    env = np.abs(mono)
    flux, centers = spectral_flux(mono)
    peaks, _ = find_peaks(flux, height=FLUX_THRESHOLD * flux.max(), distance=int(0.05 * SR / 64))
    onsets = []
    for k in peaks:
        approx = int(max(0, centers[k]))
        att = refine_attack(env, approx)
        onsets.append({'attack': att, 'flux': float(flux[k] / flux.max())})
    onsets.sort(key=lambda o: o['attack'])
    # pico de cada golpe hasta el siguiente ataque (máx. 100 ms)
    for i, o in enumerate(onsets):
        nxt = onsets[i + 1]['attack'] if i + 1 < len(onsets) else len(mono)
        end = min(nxt, o['attack'] + int(0.1 * SR))
        o['peak'] = float(np.abs(x[o['attack']:end]).max())
        o['next'] = int(nxt)
        o['pre'] = float(np.abs(x[max(0, o['attack'] - 2000):max(0, o['attack'] - 100)]).max()) if o['attack'] > 100 else 0.0
        o['step'] = int(round(o['attack'] / STEP))
        o['dev_ms'] = (o['attack'] - o['step'] * STEP) / SR * 1000
    maxpk = max(o['peak'] for o in onsets)
    kept = [o for o in onsets if o['peak'] >= GHOST_THRESHOLD * maxpk]
    ghosts = [o for o in onsets if o['peak'] < GHOST_THRESHOLD * maxpk]
    return kept, ghosts


def pitch_of(mono, start, length):
    """Fundamental (autocorrelación) en la parte estable del golpe (desde +40 ms)."""
    a = start + min(int(0.04 * SR), length // 3)
    seg = mono[a:a + max(2048, min(8192, length - (a - start)))]
    seg = seg - seg.mean()
    ac = np.correlate(seg, seg, 'full')[len(seg) - 1:]
    ac = ac / ac[0]
    lo, hi = int(SR / 1500), int(SR / 40)
    # Busca el pico después del primer cruce por cero (evita el lóbulo central).
    neg = np.nonzero(ac[:hi] < 0)[0]
    if len(neg):
        lo = max(lo, int(neg[0]))
    lag = lo + int(np.argmax(ac[lo:hi]))
    # Evita subarmónicos: si lag/2 (o lag/3) correlaciona casi igual, la fundamental es más aguda.
    for div in (2, 3):
        cand = lag / div
        if cand >= lo:
            c = int(round(cand))
            j = c - 2 + int(np.argmax(ac[c - 2:c + 3]))
            if ac[j] > 0.85 * ac[lag]:
                lag = j
                break
    if 1 <= lag < len(ac) - 1:
        y0, y1, y2 = ac[lag - 1], ac[lag], ac[lag + 1]
        d = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2) if (y0 - 2 * y1 + y2) != 0 else 0.0
    else:
        d = 0.0
    return float(SR / (lag + float(np.clip(d, -0.5, 0.5))))


def choose_hit(onsets, length, exclude_steps):
    # Se descartan los golpes que empiezan en las primeras 256 muestras del archivo
    # (su transitorio puede estar cortado por la exportación).
    cands = [o for o in onsets if o['step'] not in exclude_steps and o['attack'] >= 256] or onsets
    med = float(np.median([o['peak'] for o in cands]))

    def score(o):
        avail = min(o['next'], length) - o['attack']
        pre_rel = o['pre'] / o['peak'] if o['peak'] else 1
        clean = pre_rel < 0.1
        return (clean, round(avail / STEP), -abs(o['peak'] - med) / med, -pre_rel)

    return max(cands, key=score)


def echo_cut(x, start, limit):
    """Fin del golpe seco antes del primer eco de un delay grabado en la pista:
    mínimo del envolvente (bloques de 10 ms) tras caer >= 30 dB, si luego sube >= 12 dB."""
    blk = 441
    e = np.abs(x[start:limit]).max(1)
    nb = len(e) // blk
    env = 20 * np.log10(e[:nb * blk].reshape(nb, blk).max(1) + 1e-12)
    env -= env.max()
    run_min, i_min = 0.0, 0
    for i, v in enumerate(env):
        if v < run_min:
            run_min, i_min = v, i
        elif run_min <= -30 and v - run_min >= 12:
            return start + (i_min + 1) * blk
    return limit


def cut_oneshot(x, hit, max_s, echo_guard=False):
    mono = x.mean(1)
    start = zero_cross_before(mono, hit['attack'])
    limit = min(hit['next'], len(x), start + int(max_s * SR))
    if echo_guard:
        limit = echo_cut(x, start, limit)
    seg = x[start:limit].copy()
    peak = np.abs(seg).max()
    gain_norm = PEAK_TARGET / peak
    thr = 10 ** (TAIL_DBFS / 20) / gain_norm  # -60 dBFS tras normalizar
    blk = 441
    nb = len(seg) // blk
    blocks = np.abs(seg[:nb * blk]).reshape(nb, blk, -1).max(axis=(1, 2))
    loud = np.nonzero(blocks > thr)[0]
    tail_end = (loud[-1] + 1) * blk + FADE_OUT_CLEAN if len(loud) else len(seg)
    truncated = tail_end >= len(seg)
    end = min(len(seg), tail_end)
    seg = seg[:end]
    fade_out = FADE_OUT_CUT if truncated else FADE_OUT_CLEAN
    seg[:FADE_IN] *= np.linspace(0, 1, FADE_IN)[:, None]
    seg[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None] ** 2
    return seg, start, truncated, peak


def num(v):
    """126.0 → 126 (para que songs.js conserve enteros)."""
    return int(v) if float(v).is_integer() else float(v)


def configure(cfg):
    global SR, STEP, BAR, STEPS, FADE_IN, FADE_OUT_CLEAN, FADE_OUT_CUT
    SR = int(cfg['sampleRate'])
    step = Fraction(SR * 60) / (Fraction(str(cfg['bpm'])) * cfg['stepsPerBeat'])
    if step.denominator != 1:
        sys.exit('error: con %s BPM y %d pasos por tiempo el paso es %.3f muestras (no entero); '
                 'el compás no cae en una muestra exacta' % (cfg['bpm'], cfg['stepsPerBeat'], float(step)))
    STEP = int(step)
    STEPS = int(cfg['steps'])
    BAR = STEP * STEPS
    FADE_IN = int(0.0005 * SR)
    FADE_OUT_CLEAN = int(0.010 * SR)
    FADE_OUT_CUT = int(0.020 * SR)


def parse_args():
    ap = argparse.ArgumentParser(
        description='Analiza, recorta y exporta los samples del remix de una canción '
                    '(one-shots WAV 16 bit y loops AAC .m4a) y escribe summary.json.',
        epilog='Ejemplo (Free Your Mind): python -I tools/audio/process-remix.py '
               '--config tools/audio/config/free-your-mind.json')
    ap.add_argument('--config', required=True,
                    help='JSON de la canción (slug, sampleRate, bpm, bpmMin, bpmMax, steps, stepsPerBeat, tracks)')
    ap.add_argument('--src', help='carpeta de WAV originales (por defecto source-audio/<slug>/)')
    ap.add_argument('--processed', help='carpeta de WAV intermedios (por defecto source-audio/<slug>/processed/)')
    ap.add_argument('--out', help='carpeta servida (por defecto src/assets/audio/<slug>/)')
    ap.add_argument('--summary', help='summary.json de salida (por defecto <processed>/summary.json)')
    ap.add_argument('--bpm', type=float, help='tempo nominal; sustituye al del JSON')
    ap.add_argument('--bpm-min', type=float, help='mínimo del control de tempo (por defecto el JSON o bpm·0,8)')
    ap.add_argument('--bpm-max', type=float, help='máximo del control de tempo (por defecto el JSON o bpm·1,2)')
    ap.add_argument('--steps', type=int, help='pasos por compás; sustituye al del JSON')
    ap.add_argument('--steps-per-beat', type=int, help='pasos por tiempo (4 = semicorcheas); sustituye al del JSON')
    return ap.parse_args()


def load_config(args):
    with open(args.config, encoding='utf-8') as f:
        cfg = json.load(f)
    for key, val in (('bpm', args.bpm), ('bpmMin', args.bpm_min), ('bpmMax', args.bpm_max),
                     ('steps', args.steps), ('stepsPerBeat', args.steps_per_beat)):
        if val is not None:
            cfg[key] = val
    missing = [k for k in ('slug', 'bpm', 'steps', 'stepsPerBeat', 'tracks') if k not in cfg]
    if missing:
        sys.exit('error: faltan claves en %s: %s' % (args.config, ', '.join(missing)))
    cfg.setdefault('sampleRate', 44100)
    cfg['bpm'] = num(cfg['bpm'])
    cfg['bpmMin'] = num(cfg.get('bpmMin', round(cfg['bpm'] * 0.8)))
    cfg['bpmMax'] = num(cfg.get('bpmMax', round(cfg['bpm'] * 1.2)))
    if not cfg['bpmMin'] <= cfg['bpm'] <= cfg['bpmMax']:
        sys.exit('error: bpm %s fuera del rango %s–%s' % (cfg['bpm'], cfg['bpmMin'], cfg['bpmMax']))
    slug = cfg['slug']
    src = args.src or os.path.join(ROOT, 'source-audio', slug)
    processed = args.processed or os.path.join(src, 'processed')
    out = args.out or os.path.join(ROOT, 'src', 'assets', 'audio', slug)
    summary_path = args.summary or os.path.join(processed, 'summary.json')
    return cfg, src, processed, out, summary_path


def main():
    cfg, src, processed, out, summary_path = load_config(parse_args())
    configure(cfg)
    slug = cfg['slug']
    os.makedirs(processed, exist_ok=True)
    os.makedirs(out, exist_ok=True)
    summary = {'slug': slug, 'sampleRate': SR, 'bpm': cfg['bpm'], 'bpmMin': cfg['bpmMin'],
               'bpmMax': cfg['bpmMax'], 'steps': STEPS, 'stepsPerBeat': int(cfg['stepsPerBeat']),
               'stepFrames': STEP, 'barFrames': BAR, 'tracks': []}
    tempo_pts = []

    for t in cfg['tracks']:
        tid = t['id']
        x = load_wav(os.path.join(src, tid + '.wav'))
        n = len(x)
        dc = x.mean(0)
        info = {'id': tid, 'type': t['type'], 'sourceFrames': n, 'sourceBars': n / BAR,
                'dc': [float(v) for v in dc], 'sourcePeakDbfs': float(20 * np.log10(np.abs(x).max()))}
        if t['type'] == 'oneshot' or np.abs(dc).max() > 0.0005:
            x = x - dc
            info['dcRemoved'] = True
        else:
            info['dcRemoved'] = False

        onsets, ghosts = detect_onsets(x)
        mono = x.mean(1)
        for o in onsets:
            if t['pitched']:
                f = pitch_of(mono, o['attack'], o['next'] - o['attack'])
                o['f0'] = f
                o['note'], o['midi'] = note_name(f)
            if t['type'] == 'oneshot' and o['flux'] > 0.6 and abs(o['dev_ms']) < 10:
                tempo_pts.append((o['step'], o['attack']))
        info['onsets'] = [{k: (round(v, 4) if isinstance(v, float) else v) for k, v in o.items()} for o in onsets]
        info['ghosts'] = [{'step': g['step'], 'peakRel': round(g['peak'] / max(o['peak'] for o in onsets), 3)} for g in ghosts]
        info['onsetSteps'] = [o['step'] for o in onsets]
        if t['pitched']:
            # Agrupa los tonos que distan menos de medio semitono (2,9 %): cada grupo es una nota.
            fs = sorted(o['f0'] for o in onsets)
            groups = [[fs[0]]]
            for f in fs[1:]:
                if f / groups[-1][-1] > 2 ** (0.5 / 12):
                    groups.append([f])
                else:
                    groups[-1].append(f)
            info['notes'] = ['%.1f Hz %s (%d golpes)' % (np.mean(g), note_name(np.mean(g))[0], len(g)) for g in groups]

        if t['type'] == 'oneshot':
            pattern = [0] * STEPS
            for o in onsets:
                pattern[o['step'] % STEPS] = 1
            hit = choose_hit(onsets, n, t.get('exclude_steps', []))
            seg, start, truncated, orig_peak = cut_oneshot(x, hit, t['max'], t.get('echo_guard', False))
            corr = float(np.corrcoef(seg[:, 0], seg[:, 1])[0, 1]) if seg.shape[1] == 2 else 1.0
            mono_out = corr > 0.99
            if mono_out:
                seg = seg.mean(1, keepdims=True)
            peak_now = np.abs(seg).max()
            seg = seg * (PEAK_TARGET / peak_now)
            gain = float(min(1.0, peak_now / PEAK_TARGET))
            fname = tid + '.wav'
            save_wav(os.path.join(processed, fname), seg)
            save_wav(os.path.join(out, fname), seg)
            info.update({
                'file': fname, 'frames': int(len(seg)), 'durationMs': round(len(seg) / SR * 1000, 1),
                'chosenStep': hit['step'], 'chosenAttack': hit['attack'], 'cutStart': start,
                'truncatedByNextHit': bool(truncated), 'lrCorrelation': round(corr, 4),
                'channels': 1 if mono_out else 2, 'origPeakDbfs': round(20 * np.log10(peak_now), 2),
                'gain': round(gain, 3), 'pattern': pattern,
                'bytes': os.path.getsize(os.path.join(out, fname)),
            })
            if t.get('exclude_steps'):
                info['excludedSteps'] = t['exclude_steps']
        else:
            if n % BAR:
                sys.exit('error: el loop %s dura %d muestras, que no es múltiplo del compás (%d)' % (tid, n, BAR))
            wav_p = os.path.join(processed, tid + '.wav')
            save_wav(wav_p, x)
            m4a = os.path.join(out, tid + '.m4a')
            subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '192000', '-q', '127', '-s', '3',
                            wav_p, m4a], check=True)
            afinfo = subprocess.run(['afinfo', m4a], capture_output=True, text=True, check=True).stdout
            valid = None
            for line in afinfo.splitlines():
                if 'valid frames' in line:
                    valid = int(line.split('valid frames')[0].split()[-1].rstrip(','))
            info.update({
                'file': tid + '.m4a', 'frames': n, 'afinfoValidFrames': valid,
                'channels': 2, 'gain': 1.0, 'pattern': [1] * STEPS,
                'durationMs': round(n / SR * 1000, 1),
                'lrCorrelation': round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 4),
                'bytes': os.path.getsize(m4a),
            })
        summary['tracks'].append(info)

    steps = np.array([p[0] for p in tempo_pts], dtype=float)
    atts = np.array([p[1] for p in tempo_pts], dtype=float)
    slope, icpt = np.polyfit(steps, atts, 1)
    resid = atts - (slope * steps + icpt)
    summary['tempo'] = {
        'onsetsUsed': len(tempo_pts),
        'samplesPerStep': float(slope),
        'bpm': float(60 * SR / (slope * 4)),
        'offsetMs': float(icpt / SR * 1000),
        'residualStdMs': float(resid.std() / SR * 1000),
        'residualMaxMs': float(np.abs(resid).max() / SR * 1000),
    }
    dev = summary['tempo']['bpm'] / cfg['bpm'] - 1
    summary['tempo']['deviationFromNominal'] = float(dev)
    if abs(dev) > TEMPO_TOLERANCE:
        print('AVISO: tempo medido %.3f BPM frente a %s nominal (%+.2f %%). Revisa "bpm" en el JSON.' % (
            summary['tempo']['bpm'], cfg['bpm'], dev * 100), file=sys.stderr)
    with open(summary_path, 'w') as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
    print('tempo %.3f BPM (offset %.2f ms, resid std %.2f ms, max %.2f ms, %d ataques)' % (
        summary['tempo']['bpm'], summary['tempo']['offsetMs'], summary['tempo']['residualStdMs'],
        summary['tempo']['residualMaxMs'], len(tempo_pts)))
    for tr in summary['tracks']:
        print('%-17s %-7s ch%d gain %.3f frames %7d (%6.1f ms) %s onsets %s %s%s' % (
            tr['id'], tr['type'], tr['channels'], tr['gain'], tr['frames'], tr['durationMs'],
            ''.join('x' if v else '-' for v in tr['pattern']), tr['onsetSteps'],
            ('elegido paso %d corte@%d trunc=%s corr=%.3f' % (tr['chosenStep'], tr['cutStart'], tr['truncatedByNextHit'], tr['lrCorrelation'])) if tr['type'] == 'oneshot' else ('valid=%s' % tr['afinfoValidFrames']),
            (' notas %s' % tr['notes']) if 'notes' in tr else ''))


if __name__ == '__main__':
    main()
