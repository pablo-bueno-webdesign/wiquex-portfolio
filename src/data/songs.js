/**
 * Datos del portfolio (canciones, enlaces y configuración de los remixes).
 * Se carga como script (no JSON) para que la web funcione también abriendo
 * los HTML directamente (file://), sin servidor local.
 * Expone únicamente window.App.data.
 */
(() => {
  'use strict';

  const app = window.App || {};
  window.App = app;

  app.data = {
  "artist": "wiquex",
  "songs": [
    {
      "id": "free-your-mind",
      "title": "Free Your Mind",
      "type": "Single",
      "year": 2025,
      "theme": "free-your-mind",
      "cover": "assets/img/covers/free-your-mind-640.jpg",
      "coverSrcset": "assets/img/covers/free-your-mind-640.jpg 640w, assets/img/covers/free-your-mind-1280.jpg 1280w",
      "links": {
        "spotify": "https://open.spotify.com/album/77s8CJJ1LQ4pRnqT5SwxP6",
        "youtube": null,
        "bandcamp": "https://wiquex.bandcamp.com/album/free-your-mind"
      },
      "remix": {
        "enabled": true,
        "status": "ready",
        "samplesPath": "assets/audio/free-your-mind/",
        "bpm": 126,
        "bpmMin": 100,
        "bpmMax": 150,
        "steps": 16,
        "stepsPerBeat": 4,
        "sampleRate": 44100,
        "barFrames": 84000,
        "tracks": [
          {
            "id": "kick",
            "label": "Kick",
            "group": "kick",
            "type": "oneshot",
            "file": "kick.wav",
            "frames": 21004,
            "gain": 0.303,
            "pattern": [
              1,
              0,
              0,
              0,
              1,
              0,
              0,
              0,
              1,
              0,
              0,
              0,
              1,
              0,
              0,
              0
            ],
            "muted": false
          },
          {
            "id": "snare-1",
            "label": "Snare 1",
            "group": "snare",
            "type": "oneshot",
            "file": "snare-1.wav",
            "frames": 19404,
            "gain": 0.174,
            "pattern": [
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              1,
              0,
              0,
              0,
              0,
              0
            ],
            "muted": false
          },
          {
            "id": "snare-2",
            "label": "Snare 2",
            "group": "snare",
            "type": "oneshot",
            "file": "snare-2.wav",
            "frames": 21609,
            "gain": 0.098,
            "pattern": [
              1,
              1,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0
            ],
            "muted": false
          },
          {
            "id": "hi-hat-1",
            "label": "Hi-hat 1",
            "group": "hi-hat",
            "type": "oneshot",
            "file": "hi-hat-1.wav",
            "frames": 7056,
            "gain": 0.09,
            "pattern": [
              0,
              0,
              0,
              0,
              1,
              0,
              0,
              0,
              0,
              1,
              0,
              0,
              1,
              0,
              0,
              0
            ],
            "muted": false
          },
          {
            "id": "hi-hat-2",
            "label": "Hi-hat 2",
            "group": "hi-hat",
            "type": "oneshot",
            "file": "hi-hat-2.wav",
            "frames": 5733,
            "gain": 0.112,
            "pattern": [
              0,
              0,
              1,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              0,
              1,
              0
            ],
            "muted": false
          },
          {
            "id": "hi-hats-16th",
            "label": "Hi-hats 16th",
            "group": "hi-hat",
            "type": "oneshot",
            "file": "hi-hats-16th.wav",
            "frames": 5252,
            "gain": 0.044,
            "pattern": [
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1
            ],
            "muted": false
          },
          {
            "id": "low-hats",
            "label": "Low hats",
            "group": "hi-hat",
            "type": "oneshot",
            "file": "low-hats.wav",
            "frames": 5288,
            "gain": 0.119,
            "pattern": [
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1
            ],
            "muted": false
          },
          {
            "id": "bass-low-tom",
            "label": "Bass",
            "group": "bass",
            "type": "oneshot",
            "file": "bass-low-tom.wav",
            "frames": 15751,
            "gain": 0.311,
            "pattern": [
              1,
              0,
              1,
              0,
              0,
              1,
              0,
              0,
              1,
              0,
              1,
              0,
              0,
              0,
              1,
              0
            ],
            "muted": false
          },
          {
            "id": "main-melody",
            "label": "Melody",
            "group": "synth",
            "type": "loop",
            "file": "main-melody.m4a",
            "frames": 336000,
            "gain": 1.0,
            "pattern": [
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1
            ],
            "muted": false
          },
          {
            "id": "secondary-melody",
            "label": "Melody 2",
            "group": "synth",
            "type": "oneshot",
            "file": "secondary-melody.wav",
            "frames": 31500,
            "gain": 0.128,
            "pattern": [
              1,
              0,
              1,
              0,
              0,
              0,
              1,
              0,
              1,
              0,
              0,
              0,
              1,
              0,
              1,
              0
            ],
            "muted": false
          },
          {
            "id": "vocals",
            "label": "Vox",
            "group": "vox",
            "type": "loop",
            "file": "vocals.m4a",
            "frames": 1344000,
            "gain": 1.0,
            "pattern": [
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1,
              1
            ],
            "muted": false
          }
        ]
      }
    },
    {
      "id": "keep-going",
      "title": "Keep Going",
      "type": "Single",
      "year": 2025,
      "theme": "keep-going",
      "cover": "assets/img/covers/keep-going-640.jpg",
      "coverSrcset": "assets/img/covers/keep-going-640.jpg 640w, assets/img/covers/keep-going-1280.jpg 1280w",
      "links": {
        "spotify": "https://open.spotify.com/album/3Gc2ryVCY46niNqj0HKjCh",
        "youtube": null,
        "bandcamp": "https://wiquex.bandcamp.com/album/keep-going"
      },
      "remix": {
        "enabled": false,
        "status": "on-hold"
      }
    },
    {
      "id": "transitions",
      "title": "Transitions",
      "type": "Single",
      "year": 2025,
      "theme": "transitions",
      "cover": "assets/img/covers/transitions-640.jpg",
      "coverSrcset": "assets/img/covers/transitions-640.jpg 640w, assets/img/covers/transitions-1280.jpg 1280w",
      "links": {
        "spotify": "https://open.spotify.com/album/2M20vKlckhg4OfPHIKOEXs",
        "youtube": null,
        "bandcamp": "https://wiquex.bandcamp.com/album/transitions-2"
      },
      "remix": {
        "enabled": false,
        "status": "on-hold"
      }
    },
    {
      "id": "amphion",
      "title": "Amphion",
      "type": "Single",
      "year": 2024,
      "theme": "amphion",
      "cover": "assets/img/covers/amphion-640.jpg",
      "coverSrcset": "assets/img/covers/amphion-640.jpg 640w, assets/img/covers/amphion-1280.jpg 1280w",
      "links": {
        "spotify": "https://open.spotify.com/album/1MFlTQRfgk0pvQMCzLlzgy",
        "youtube": "https://youtu.be/7go4qTWIfJo",
        "bandcamp": "https://wiquex.bandcamp.com/track/amphion"
      },
      "remix": {
        "enabled": false,
        "status": null
      }
    },
    {
      "id": "eclipse",
      "title": "Eclipse",
      "type": "Single",
      "year": 2024,
      "theme": "eclipse",
      "cover": "assets/img/covers/eclipse-640.jpg",
      "coverSrcset": "assets/img/covers/eclipse-640.jpg 640w, assets/img/covers/eclipse-1280.jpg 1280w",
      "links": {
        "spotify": "https://open.spotify.com/album/5jrXFx4n1YAHHRyJnmxKcN",
        "youtube": "https://youtu.be/eIgQeI9ETvU",
        "bandcamp": "https://wiquex.bandcamp.com/track/eclipse"
      },
      "remix": {
        "enabled": false,
        "status": null
      }
    },
    {
      "id": "firefly",
      "title": "Firefly",
      "type": "Single",
      "year": 2024,
      "theme": "firefly",
      "cover": "assets/img/covers/firefly-640.jpg",
      "coverSrcset": "assets/img/covers/firefly-640.jpg 640w, assets/img/covers/firefly-1280.jpg 1280w",
      "links": {
        "spotify": "https://open.spotify.com/album/5K6HbxDB3VJHarj92UDn03",
        "youtube": "https://youtu.be/pS0kZRTtuT0",
        "bandcamp": "https://wiquex.bandcamp.com/track/firefly"
      },
      "remix": {
        "enabled": false,
        "status": null
      }
    },
    {
      "id": "reborn",
      "title": "Reborn",
      "type": "Single",
      "year": 2024,
      "theme": "reborn",
      "cover": "assets/img/covers/reborn-640.jpg",
      "coverSrcset": "assets/img/covers/reborn-640.jpg 640w, assets/img/covers/reborn-1280.jpg 1280w",
      "links": {
        "spotify": "https://open.spotify.com/album/5KIk7ZYJGUkE7UUuh3Fydb",
        "youtube": "https://youtu.be/J7kNN09hEzY",
        "bandcamp": "https://wiquex.bandcamp.com/track/reborn"
      },
      "remix": {
        "enabled": false,
        "status": null
      }
    },
    {
      "id": "warm-up",
      "title": "Warm Up",
      "type": "Single",
      "year": 2021,
      "theme": "warm-up",
      "cover": "assets/img/covers/warm-up-640.jpg",
      "coverSrcset": "assets/img/covers/warm-up-640.jpg 640w, assets/img/covers/warm-up-1280.jpg 1280w",
      "links": {
        "spotify": "https://open.spotify.com/album/2eIS3teaVdXvqxRRK85KUL",
        "youtube": "https://youtu.be/VHV3UftrwW4",
        "bandcamp": "https://wiquex.bandcamp.com/track/warm-up"
      },
      "remix": {
        "enabled": false,
        "status": null
      }
    },
    {
      "id": "distant-voices",
      "title": "Distant Voices",
      "type": "Single",
      "year": 2021,
      "theme": "distant-voices",
      "cover": "assets/img/covers/distant-voices-640.jpg",
      "coverSrcset": "assets/img/covers/distant-voices-640.jpg 640w, assets/img/covers/distant-voices-1280.jpg 1280w",
      "links": {
        "spotify": "https://open.spotify.com/album/5oMKDmSjeKhLYFHJH9sEi4",
        "youtube": "https://youtu.be/O0zdajAT3pk",
        "bandcamp": "https://wiquex.bandcamp.com/track/distant-voices"
      },
      "remix": {
        "enabled": false,
        "status": null
      }
    }
  ]
};
})();
