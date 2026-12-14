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

    python3 test/run.py --timeout 420 -- node test/review.mjs gallery

Open the printed contact sheet and inspect the PNGs. Run on both revisions for
comparisons. The tool creates a fresh temporary directory per run. Keep review
images, reports and photographic references out of the public repository.
