# LYNXHAN_DOCKERqa verification

The original 37 JavaScript regression cases are retained. Hosting coverage checks the static build, complete byte-for-byte asset copying, PHP exclusion, generated health metadata, compatibility rewrites and removal of root container auto-detection files. The Docker build context and Compose configuration retain PHP. Current results: 38 tests pass, no failures, two PHP HTTP tests skipped because PHP is not installed. Docker is not installed and no real Vercel deployment was executed. The previous release browser checks are historical, not newly repeated here.

Run node --test tests/*.cjs. Run node scripts/build-vercel.mjs to produce .vercel-static. PHP tests execute when PHP_BINARY points to a working PHP CLI or php is installed. See QA-results.txt for actual results. No live AI credentials were used.
