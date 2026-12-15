"""Build an offline, private comparison of two test/dimensions.mjs snapshots."""
import argparse
import base64
import json
import math
from html import escape
from pathlib import Path


def value(snapshot, path):
    key, name = path.split('.')
    section = snapshot['sections'].get(key, {})
    if 'values' not in section:
        return None
    number = section['values'][name]
    if not math.isfinite(number):
        raise ValueError(path)
    return number


def evaluate(snapshot, check):
    a = value(snapshot, check['measure'])
    b = value(snapshot, check['over']) if 'over' in check else 1
    if a is None or b is None or b <= 0:
        return None
    return a / b


def compare(actual, check):
    if actual is None:
        return 'missing', 'Unmeasured'
    target = check['target']
    if not math.isfinite(target) or target <= 0:
        raise ValueError('Expected positive reference')
    error = actual / target - 1
    size = abs(error)
    level = 'close' if size < .05 else 'check' if size < .10 else 'likely' if size <= .20 else 'priority'
    return level, f'{actual:.3f} ({error:+.1%})'


def report(spec, before, after, root=Path('.')):
    if before['unit'] != 'm' or after['unit'] != 'm':
        raise ValueError('Expected metres')
    tiles, rows = [], []
    for i, check in enumerate(spec['checks']):
        name = escape(check['name'])
        note = escape(check['evidence'])
        ref = check['target']
        tol = check['uncertainty']
        if not 0 <= tol < 1:
            raise ValueError('Uncertainty is a fraction')
        old, new = [evaluate(snapshot, check) for snapshot in (before, after)]
        (c1, t1), (c2, t2) = [compare(x, check) for x in (old, new)]
        status = 'Unmeasured'
        if new is not None:
            status = 'Inside reference band' if abs(new / ref - 1) <= tol else 'Outside band · review'
        tiles.append(f'<a href="#m{i}" class="{c2}">{name}<br>{t2}</a>')
        picture = ''
        if 'image' in check:
            data = base64.b64encode((root / check['image']).read_bytes()).decode('ascii')
            picture = f'<img loading="lazy" src="data:image/jpeg;base64,{data}" alt="{name} · reference landmarks">'
        rows.append(f"""<article id="m{i}"><h2>{name}</h2>
        <p>Reference {ref:.3f} ± {tol:.0%} · {status}</p>
        <div class="grid"><div class="{c1}">Before<br>{t1}</div><div class="{c2}">After<br>{t2}</div></div>
        {picture}<p>{note}</p><a href="#top">Back to overview ↑</a></article>""")
    if not tiles:
        raise ValueError('Empty reference set')
    return f"""<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Dimensional review · {escape(spec['name'])}</title>
    <style>body{{margin:2rem auto;max-width:54rem;padding:0 1rem;color:#153333;background:#faf9f5;font:17px/1.5 system-ui}}
    a{{color:inherit}}h1,h2{{line-height:1.15}}article{{border-top:1px solid #bbc9c6;margin-top:2rem}}
    img{{display:block;max-width:100%;margin:1rem auto}}.grid,nav{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}}
    .grid div,nav a{{padding:.72rem;border-radius:.4rem;font-weight:600;overflow-wrap:anywhere}}
    .close{{background:#c9ead8}}.check{{background:#fff0af}}.likely{{background:#ffd1a0}}.priority{{background:#ffbcb2}}.missing{{background:#ddd}}
    @media(max-width:480px){{body{{font-size:15px}}nav{{grid-template-columns:1fr}}}}</style>
    <body id="top"><h1>{escape(spec['name'])}</h1>
    <p>{escape(spec['revisions'])}</p><p>{escape(spec['scope'])}</p>
    <h2>After · distance from reference</h2><nav>{''.join(tiles)}</nav>
    <p><span class="close">Under 5%</span> · <span class="check">5–10%</span> ·
    <span class="likely">10–20%</span> · <span class="priority">Over 20%</span> ·
    <span class="missing">Unmeasured</span>. Colour shows absolute difference.
    The reference band separately accounts for perspective, edge selection and scale uncertainty.
    Check a second view before changing geometry.</p>{''.join(rows)}</body></html>"""


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ('spec', 'before', 'after', 'output'):
        parser.add_argument(key, type=Path)
    args = parser.parse_args()
    inputs = [json.loads(path.read_bytes()) for path in (args.spec, args.before, args.after)]
    html = report(*inputs, root=args.spec.parent)
    args.output.write_text(html, encoding='utf-8')
    args.output.chmod(0o600)
