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
