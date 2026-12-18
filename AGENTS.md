# Artwork and provenance

Do not copy artwork. Create a new composition that conveys the broad style,
expression and atmosphere of the space. This applies to paintings, portraits,
prints, sculptures, reliefs, textiles and details embedded in architecture.
Change distinctive arrangements, poses, silhouettes, motifs and ornament.
Tracing, sampling, procedural redrawing or reducing detail does not make a
copy independent. Do not use Google Street View, including as a reference.

Age alone is not clearance. A closer historical reconstruction requires
documented public-domain status for the work, a separate check of the
reference image's rights and explicit approval. When uncertain, invent.
Keep photographs and comparison evidence private. Never ship a reference
image, including one embedded in code or a generated bundle.

Put standalone artwork builders in the matching type under `src/assets/`.
Keep placement and navigation in the room. Index embedded work alongside
the standalone builders so reviewers can find it by type and location.
For each review record the revision, source path and symbol, work and artist
if known, reference and credit, model view, comparison and open questions.
Distinguish source inspection from visual comparison and rights verification.
Missing, blocked or partial evidence is a gap, never a completed comparison.

# Design twice

For each substantial change, sketch two distinct solutions before choosing.
Compare them against the same source evidence, constraints and acceptance
checks. Prototype both when the tradeoff depends on appearance or performance.
Record the choice and why the alternative lost in the private review notes.
For performance work, compare identical first and repeat walks, including
reverse approaches. Preserve visual fidelity, resolution, shadows, HDR,
antialiasing and animation cadence. Verify visual parity before publishing.

# Direct integration handoffs

When working with agents, the integration agent owns the shared private
`TODO.md` and `queue/`. Implementation agents send results and blockers
directly to integration through their own queue entries. Include changed
files, both designs, evidence, checks, remaining risks and replay steps.
Integration requests revisions directly, checks the combined result and
tracks each assignment through release or a documented hold. Send the
publishing agent verified batches or blockers that need a decision.
Commit and push each verified batch promptly and confirm deployment.

# Browser jobs (Linux / WSL2)

Run every Playwright job through the shared launcher, including one-off
captures and private copies. Use the same WSL user and shared /tmp.
The default is exclusive. For coordinated parallel reviews set the same
`FOLKETINGET_BROWSER_SLOTS=2` on each launcher. Increase gradually only
while CPU, memory, swap and remote access stay healthy; five is the hard
limit across copies. Never launch multiple browsers inside one job. Back
off on pressure. Exit 75 means busy; defer rather than retry in a loop.
Do not start a batch of waiting workers, bypass the lock with another
profile, or connect to a personal browser. Leave the lock file in place.

    python3 test/browser.py --timeout 420 -- node test/review.mjs gallery
    python3 test/browser.py --timeout 420 -- node test/turns.mjs
    python3 test/browser.py --timeout 420 -- node test/hotspots.mjs --browser kongeporten
    python3 test/browser.py --timeout 420 -- node test/mobile-stress.mjs
    npm run test:walk -- --suite smoke

The npm walk command already takes the lock. For new jobs import
`withBrowser` from `test/browser.mjs` and await `withBrowser(async browser =>
{ /* ... */ })`. Run Node as the launcher's direct child (use exec in shell
wrappers). Only use the browser it supplies. The callback owns work, the
helper closes pages, contexts and browser, and test/run.py enforces the
deadline and reaps only that command's descendants. Exit 124 means timeout.
Use `python3 test/check-browser.py` for lightweight lifecycle checks.

# Shared-object review

For visual or layout changes, find the builder, its callers, mirrored or rotated
copies, and other implementations of the same kind of object. Apply general
quality improvements at the shared source. Preserve locally documented
dimensions, materials, counts and exceptions.

Before publishing, review the reported view, the reverse approach and at least
one other occurrence when one exists. For stairs, also inspect both landings,
exposed ends, tread support, and walking in both directions. Check every
distinct construction variant. Record what was reviewed and why any variants
were excluded. A blocked camera or missing image is not a visual pass.

Run `node test/review.mjs` to list reusable camera sets. Add missing views in
`test/review-views.mjs`. For example, from the project root after installing
Playwright Chromium:

    python3 test/browser.py --timeout 420 -- node test/review.mjs gallery

Open the printed contact sheet and inspect the PNGs. Run on both revisions for
comparisons. The tool creates a fresh temporary directory per run. Keep review
images, reports and photographic references out of the public repository.

# Dimensional review

For each 100-drop campaign, compare the frozen walk revision with the
published revision using the same measurement code. Run
`node test/dimensions.mjs /path/to/private/snapshot.json` in each tree.
Keep reference photos, picked points, snapshots and reports private.
Extend the probes for newly visited construction types. Record which
locations had usable landmarks and which could not be measured.

Take photo measurements before looking up model dimensions. Use clear
edges, nearby same-plane spans, paired or repeated features, and dimensioned
sections where available. For oblique views fit the camera or rectify the
plane first. Check for local exceptions and verify outliers independently
from a second view before changing geometry. Missing or occluded landmarks
are unmeasured. Keep reference uncertainty separate from discrepancy bands.

Build the private heatmap with
`python3 test/dimension-review.py checks.json before.json after.json report.html`.
The private JSON has name, revisions, scope and a checks array. Each check
has name, measure (section.field), optional over (denominator section.field),
positive target, uncertainty (fraction), evidence and optional image (local
annotated JPEG). Record before/after spans over the reference and matched
walk views. Group related measurements by feature when counting findings.
