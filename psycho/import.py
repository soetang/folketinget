"""Cook a project-owned baked hall GLB into a new private local PE player."""
import argparse
import json
import os
from pathlib import Path
import shutil
import struct
import subprocess
import uuid

MIB = 1 << 20


def groups(path):
    # The bake exports one flat mesh per node. Count indexed and unindexed faces.
    with path.open('rb') as f:
        magic, version, _, size, kind = struct.unpack('<4sIII4s', f.read(20))
        if (magic, version, kind) != (b'glTF', 2, b'JSON'):
            raise ValueError('Expected a GLB 2.0 JSON header')
        doc = json.loads(f.read(size))
    nodes = doc['nodes']
    if sorted(doc['scenes'][doc.get('scene', 0)]['nodes']) != list(range(len(nodes))):
        raise ValueError('Expected the flat hall bake')
    counts = [a['count'] for a in doc['accessors']]
    group, vertices, faces = [], 0, 0
    for i, node in enumerate(nodes):
        v = t = 0
        for prim in doc['meshes'][node['mesh']]['primitives']:
            pos = prim['attributes']['POSITION']
            n = counts[prim.get('indices', pos)]
            if prim.get('mode', 4) != 4 or n % 3:
                raise ValueError('Expected triangle lists')
            v += counts[pos]
            t += n // 3
        if v > 220000 or t > 500000:
            raise ValueError(f'Node {i} too large for this bake')
        if vertices + v > 220000 or faces + t > 500000:
            yield group, faces
            group, vertices, faces = [], 0, 0
        group.append(i)
        vertices += v
        faces += t
    if group:
        yield group, faces


def call(method, **params):
    cmd = ['pe', method, json.dumps(dict(params, requestKey=uuid.uuid4().hex))]
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(f'{method}: {p.stderr} {p.stdout}')
    return json.loads(p.stdout)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('hall', type=Path)
    parser.add_argument('output', type=Path, help='New directory for game, web and report')
    parser.add_argument('--private-owned', action='store_true', required=True,
                        help='Confirm project ownership and authorize private local packaging only')
    args = parser.parse_args()
    os.environ['RAYON_NUM_THREADS'] = '1'
    root = args.output.resolve()
    root.mkdir(mode=0o700)
    game = root / 'game'
    call('project.create', path=str(game), template='blank')
    source = game / 'assets/hall.glb'
    source.parent.mkdir(exist_ok=True)
    shutil.copyfile(args.hall, source)
    session = call('session.open', project=str(game), branch='main')
    sid, rev = session['session'], session['revision']
    ops = [dict(op='component.set', entity='camera', component=name, value=value)
           for name, value in [('Transform', dict(translation=[41, 10.1, -64.1])),
                               ('Camera', dict(target=[41, 10.1, -73], fov=54))]]
    totals = dict(bytes=0, vertices=0, indices=0, parts=0, triangles=0)
    reports = []
    for i, (nodes, expected) in enumerate(groups(source)):
        asset = f'hall{i:02}'
        result = call('asset.import', session=sid, base=rev, id=asset, path='assets/hall.glb',
                      author='Christiansborg walk', license='Project-owned; private local evaluation only',
                      distribute=args.private_owned,
                      settings=dict(visual=True, nodes=nodes, pivot='source', threshold=1,
                                    clustered=False, triangles=500000, coarseTriangles=500))
        rev = result['revision']
        data = result['details']['asset']
        report = data['settings']['report']
        print(asset, len(nodes), expected, data['bytes'], report['triangles'], flush=True)
        if data['bytes'] >= 24*MIB or report['triangles'] != expected or report['inputTriangles'] != expected:
            raise SystemExit(f'{asset} size or triangle mismatch: {report}')
        totals['bytes'] += data['bytes']
        totals['vertices'] += report['vertices']
        totals['indices'] += 3*(expected + report['coarseTriangles'])
        totals['parts'] += 2*report['parts']
        totals['triangles'] += expected
        reports.append(dict(id=asset, nodes=nodes, bytes=data['bytes'], report=report))
        ops.append(dict(op='create', id=asset, components=dict(
            Transform=dict(translation=[0, 0, 0]), Visual=dict(kind='model', asset=asset))))
    print(totals, flush=True)
    if not reports or len(reports) > 1024 or any(totals[k] > n for k, n in
            dict(bytes=256*MIB, vertices=2400000, indices=5400000, parts=65536).items()):
        raise SystemExit('Invalid scene totals')
    (root/'report.json').write_text(json.dumps(dict(totals=totals, assets=reports), indent=2))
    rev = call('scene.patch', session=sid, base=rev, ops=ops)['revision']
    call('workspace.sync', session=sid, base=rev)
    call('session.close', session=sid)
    source.unlink()
    installer = Path(__file__).resolve().with_name('install.mjs')
    subprocess.run(['node', installer, game], check=True)
    subprocess.run(['pe', 'dev.route', game, '--route', 'benchmark'],
                   stdout=(root/'route.json').open('w'), check=True)
    if json.loads((root/'route.json').read_text())['verdict'] != 'pass':
        raise SystemExit('Chamber route failed')
    subprocess.run(['pe', 'export', 'game', '--output', 'web'], cwd=root, check=True)
    subprocess.run(['pe', 'verify', 'game/web'], cwd=root, check=True)


if __name__ == '__main__':
    main()
