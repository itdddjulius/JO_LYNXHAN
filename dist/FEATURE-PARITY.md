# QA hosting update

All existing browser logic is retained unchanged. Docker uses docker/Dockerfile and PHP. Vercel uses a static deployment with generated health JSON instead of PHP execution. This replaces the previous Container deployment configuration to avoid its registry-push stage.

# LYNXHAN functionality preservation map

Source https://github.com/itdddjulius/JO_LYNXHAN
Pinned source commit 9210d2b425c708f59eda81a55ae9687783f3d954.
The source identifies itself as JOLYNXHANqa6. LYNXHAN retains its browser modules and adds PHP HTTP hosting and Vercel container configuration.

| Capability | Implementation retained | Verification |
| --- | --- | --- |
| PDF/PPTX/XLSX selection and folder upload | app.js, parsers.js, vendor bundles | Original upload tests and browser sample ingestion |
| One file per supported type and replacement guards | app.js | Original upload/review tests |
| 30 MB per file, 65 MB batch and archive bounds | core.js, parsers.js | Original budget tests |
| Searchable PDF page and numbered-section extraction | parsers.js, PDF.js | Original core tests and sample PDF |
| PPTX slide text and speaker notes | parsers.js, JSZip | Retained parser and sample deck |
| XLSX sheets, ranges and cached numeric values | parsers.js, SheetJS | Retained parser and sample workbook |
| Bounded cross-reference traversal and cycle handling | core.js | Original reference tests |
| Evidence-backed questions | app.js, core.js | Retained handler and provider contract tests |
| Exact quotation checks and one correction attempt | answer-audit.js | Original citation-recovery tests |
| Safe retrieved-excerpt fallback | answer-audit.js | Original fallback and invalid-claim tests |
| Insufficient-evidence and network-error handling | answer-audit.js, app.js | Original empty-claim and transport tests |
| Eight provider adapters | ai.js | Original dispatch and key-isolation tests |
| Custom chat/Responses engines and Cloudflare Account ID | ai.js, app.js | Original endpoint/configuration tests |
| Local settings save, optional key persistence and Forget | app.js | Original settings tests |
| Editable evidence overlays, notes and appended records | review.js, app.js | Original review tests |
| Immutable original file bytes and downloads | review.js, app.js | Retained original-object handling |
| Sheet calculator with edit protection | core.js, review.js | Original numeric and stale-cache tests |
| URL processing and pasted-HTML fallback | app.js | Retained original implementation |
| Pinnable, draggable, resizable and scrollable windows | app.js, style.css | Retained original window implementation |
| Centred processing circle and cleanup | app.js, style.css | Original question-handler tests |
| Draft retention, reuse, repeat and question history | app.js | Original handler checks and browser QA |
| Copy/paste with native fallback | app.js | Retained original clipboard behaviour |
| Previous-question context and recent question metadata | app.js | Retained original payload generation |
| Transcript export without keys | app.js | Retained export, renamed LYNXHAN-transcript.json |
| English, Arabic RTL, French and Spanish shell | app.js, index.html | Retained translations and layout |
| Fixed header/footer, Markdown, Contact and portfolio | app.js, style.css | Retained navigation; deployment/feature-map documents added |
| Original gold architecture PDF and fixture documents | Existing binary assets | Byte-preserved files |
| Production PHP entry and health routes | index.php, router.php | Added PHP HTTP checks |
| Vercel static deployment | scripts/build-vercel.mjs, vercel.json | Complete static copy and PHP exclusion tested; cloud deployment pending |

No Python application or development scripts and no Node HTTP server are included. The JavaScript tests use Node only as development tooling. Existing limits remain explicit: scanned PDFs need OCR, formula results are cached values, evidence edits last for the browser session, URL extraction is bounded to supplied/fetchable HTML, and live provider access depends on the user's credentials and provider policies.
