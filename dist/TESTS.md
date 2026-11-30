# LYNXHAN_DOCKER verification

Current release: 38 tests passed, zero failures, two PHP HTTP tests skipped because PHP is unavailable in this packaging environment. Compose YAML, build paths, healthcheck dollar escaping and matching Dockerfiles passed static validation. Docker/Compose was unavailable, so an actual image build and container startup remain unverified. Prior LYNXHAN release verification is retained below as historical context.

---

# LYNXHAN verification record

30 November 2026. Original 37 JavaScript regression cases retained. Added configuration and PHP HTTP tests for root/static assets, document workers, samples, health routes, HTTP methods, unknown paths and production exclusion of local QA endpoints. Exact results are in QA-results.txt.

Run node --test tests/*.cjs. PHP checks require an installed php command or PHP_BINARY and report a skip if unavailable. PHP 8.4 was used for release verification. External provider requests are mocked in automated tests; live inference remains unverified without user credentials.

The Docker image build and the selected Vercel account deployment have not been executed. Provider billing/CORS, every browser and arbitrary vendor documents are outside this bounded verification. The feature map distinguishes retained code from tested interactions.

## Release results

40 automated tests passed, zero failed and zero skipped, including the original 37 cases. See QA-results.txt.

Browser smoke verification on the PHP-served application confirmed:

- Load example: three documents, six evidence records and one parsing warning.
- Sheet calculator: AmountGBP SUM = 105000 from rows 2, 3 and 4.
- Save settings with a fictional local AI fixture; send a question; reject its initial fabricated quote; retry and display the corrected citation.
- The progress window appeared and cleared, and controls re-enabled after completion.
- Clicking [S1] opened the matching PDF section with evidence title, editable text, notes, restore and export controls.

The fixture used no real provider key and is disabled in normal PHP startup and excluded from the production container. Browser checks used the demonstration dataset rather than uploading arbitrary user documents.
