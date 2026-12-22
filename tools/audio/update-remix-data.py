#!/usr/bin/env python3
"""
Escribe la sección `remix` de una canción en src/data/songs.js a partir del
summary.json de process-remix.py (agente audio-fixer). Solo toca `remix` de esa
canción; conserva id, label, group y el orden de las pistas existentes.

Uso: python3 -I tools/audio/update-remix-data.py <songs.js> <summary.json> [opciones]
     python3 -I tools/audio/update-remix-data.py --help

El slug, el tempo (`bpm`, `bpmMin`, `bpmMax`), la rejilla (`steps`,
`stepsPerBeat`), `sampleRate` y `barFrames` se leen del summary.json (que
process-remix.py toma del JSON de la canción en tools/audio/config/). Si el
summary no trae rango, se usa ±20 % del bpm. Avisa si el tempo medido por
regresión se aleja más de un 1 % del nominal o si barFrames no cuadra con el
tempo.
"""
import argparse
import json
import sys

PREFIX = 'app.data = '
SUFFIX = ';\n})();'
TEMPO_TOLERANCE = 0.01


def num(v):
    return int(v) if float(v).is_integer() else float(v)


def parse_args():
    ap = argparse.ArgumentParser(
        description='Actualiza la sección remix de una canción en songs.js con el summary.json de process-remix.py.',
        epilog='Ejemplo (Free Your Mind): python3 -I tools/audio/update-remix-data.py src/data/songs.js '
               'source-audio/free-your-mind/processed/summary.json')
    ap.add_argument('songs_js', help='ruta a src/data/songs.js')
    ap.add_argument('summary', help='summary.json generado por process-remix.py')
    ap.add_argument('--slug', help='id de la canción en songs.js (por defecto, el slug del summary)')
    ap.add_argument('--bpm-min', type=float, help='sustituye al bpmMin del summary')
    ap.add_argument('--bpm-max', type=float, help='sustituye al bpmMax del summary')
    return ap.parse_args()


def main():
    args = parse_args()
    with open(args.songs_js, encoding='utf-8') as f:
        src = f.read()
    i = src.index(PREFIX) + len(PREFIX)
    j = src.index(SUFFIX)
    data = json.loads(src[i:j])
    with open(args.summary, encoding='utf-8') as f:
        summary = json.load(f)
    for key in ('slug', 'bpm', 'steps', 'stepsPerBeat', 'sampleRate', 'barFrames', 'tracks'):
        if key not in summary:
            sys.exit('error: el summary no tiene "%s"; regenéralo con process-remix.py' % key)
    slug = args.slug or summary['slug']
    bpm = num(summary['bpm'])
    bpm_min = num(args.bpm_min if args.bpm_min is not None else summary.get('bpmMin', round(bpm * 0.8)))
    bpm_max = num(args.bpm_max if args.bpm_max is not None else summary.get('bpmMax', round(bpm * 1.2)))
    if not bpm_min <= bpm <= bpm_max:
        sys.exit('error: bpm %s fuera del rango %s–%s' % (bpm, bpm_min, bpm_max))

    expected_bar = summary['sampleRate'] * 60 / (bpm * summary['stepsPerBeat']) * summary['steps']
    if abs(expected_bar - summary['barFrames']) > 0.5:
        print('AVISO: barFrames %d no corresponde a %s BPM (%.1f)' % (summary['barFrames'], bpm, expected_bar),
              file=sys.stderr)
    measured = summary.get('tempo', {}).get('bpm')
    if measured and abs(measured / bpm - 1) > TEMPO_TOLERANCE:
        print('AVISO: tempo medido %.3f BPM frente a %s nominal' % (measured, bpm), file=sys.stderr)

    processed = {t['id']: t for t in summary['tracks']}
    song = next((s for s in data['songs'] if s['id'] == slug), None)
    if song is None:
        sys.exit('error: no hay ninguna canción "%s" en %s' % (slug, args.songs_js))
    old = song['remix']
    tracks = []
    for t in old['tracks']:
        p = processed[t['id']]
        if len(p['pattern']) != summary['steps']:
            sys.exit('error: el patrón de %s tiene %d pasos y steps = %d' % (t['id'], len(p['pattern']), summary['steps']))
        tracks.append({
            'id': t['id'],
            'label': t['label'],
            'group': t['group'],
            'type': p['type'],
            'file': p['file'],
            'frames': p['frames'],
            'gain': p['gain'],
            'pattern': p['pattern'],
            'muted': False,
        })
    song['remix'] = {
        'enabled': old.get('enabled', True),
        'status': old.get('status', 'ready'),
        'samplesPath': old['samplesPath'],
        'bpm': bpm,
        'bpmMin': bpm_min,
        'bpmMax': bpm_max,
        'steps': summary['steps'],
        'stepsPerBeat': summary['stepsPerBeat'],
        'sampleRate': summary['sampleRate'],
        'barFrames': summary['barFrames'],
        'tracks': tracks,
    }
    out = src[:i] + json.dumps(data, indent=2, ensure_ascii=False) + src[j:]
    with open(args.songs_js, 'w', encoding='utf-8') as f:
        f.write(out)


if __name__ == '__main__':
    main()
