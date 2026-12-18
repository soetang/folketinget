# Folketingssalen · local PsychoEngine experiment

This is a static chamber walk, with a free camera on the eye-height plane.
No collision, animated visitors, adjacent rooms or outdoor walk. The live site
uses Three.js. This experimental build needs WebGPU and localhost or HTTPS.

Use PsychoEngine 0.1.1 (pe on PATH), Python 3.10+ and Node 22. Supply the
private flat, baked hall.glb in world metres from the walk's offline export.
The mesh and cooked player are not included. From the repository root:

    python3 psycho/import.py /path/to/baked/hall.glb /tmp/folketinget-player --private-owned
    python3 -m http.server 8221 --bind 127.0.0.1 --directory /tmp/folketinget-player/game/web

Use a fresh output directory. The import counts every node and checks the
fine triangle counts against the source before exporting. See report.json for
per-asset figures and route.json for the native simulation. Use only a local
asset you can package for private evaluation. Keep the output private.

Open http://127.0.0.1:8221/ in a WebGPU browser. Select Play, then use WASD
to walk and the arrows to look. R resets the view; B starts the 600-tick
return walk. Press Esc to release the pointer. Ctrl+C stops the server.
