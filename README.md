# LYNXHAN_DOCKER

## Start with Docker Compose

Install Docker Desktop (or Docker Engine with the Compose v2 plugin) and start Docker. Extract this ZIP and open a terminal in the LYNXHAN_DOCKER folder containing compose.yaml. Run:

    docker compose up

The first run downloads the FrankenPHP/PHP 8.4 base image and builds the application. Open http://localhost:8080. The health endpoint is http://localhost:8080/health. No local PHP, Node, Python, npm, Composer, database or API key is required to start the application. AI answers still require the user's provider key entered in the application.

To run in the background:

    docker compose up -d

To inspect status and logs:

    docker compose ps
    docker compose logs -f lynxhan

To stop and remove the container:

    docker compose down

To rebuild after editing application files:

    docker compose up --build

If port 8080 is occupied, set LYNXHAN_PORT in a .env file alongside compose.yaml, for example LYNXHAN_PORT=8081, then run docker compose up and open http://localhost:8081. No .env file is needed for the default port. Docker publishes the port on the host; use a loopback-only mapping if access should be limited to your own computer.

## What is included

The existing HTML5/CSS/JavaScript/PHP application, all parsing and AI modules, vendor assets, samples, four languages, original tests, PHP entry routes and Vercel configuration are retained. Dockerfile packages dist/ only; development fixtures and tests are excluded from the image. compose.yaml adds a health check and restart policy. No source bind mounts are needed. The Vercel Dockerfile remains available separately.

Evidence and review edits remain browser-session data. Export reviews and transcripts before closing the tab. Container restarts do not provide permanent document storage. The existing LYNXHAN guide PDF describes the application; this README and Deployment document provide the Docker Compose instructions for this release.

## Verification

The previous release passed 40 automated tests and browser smoke checks. This release retains those tests. See QA-results.txt for this environment's current results; PHP HTTP checks skip when PHP is unavailable. Docker/Compose is unavailable in the packaging environment, so the image build and docker compose up could not be executed here. The Compose YAML and build paths were checked programmatically. Live provider inference remains dependent on your credentials and provider CORS.

---

# LYNXHAN - PHP-hosted Evidence Conversation Studio

Generated 30 November 2026 from https://github.com/itdddjulius/JO_LYNXHAN at commit 9210d2b425c708f59eda81a55ae9687783f3d954.

## Run locally

With PHP 8.4 or newer, run from this directory:

    php -S 127.0.0.1:8080 -t dist router.php

Open http://localhost:8080. No Node server, Python, application framework, npm package installation or Composer package is required to run LYNXHAN.

## Current functionality

The qa6 evidence workspace is preserved: PDF/PPTX/XLSX browser ingestion, eight AI providers, custom engines, reference-aware retrieval, exact citations with correction/fallback, review overlays, appended evidence, original downloads, numeric sheet calculator, URL explorer, draft/history/clipboard tools, transcripts, pinnable windows, fixed navigation, Contact and four shell languages. FEATURE-PARITY.md maps every retained capability to source modules and verification. Vendor bundles, licences, samples and the original gold design PDF remain included.

## PHP and Vercel

index.php supplies the root entry and /health and /api/health JSON routes. Static assets remain in dist/. The local router confines file serving to that document root. Dockerfile.vercel runs FrankenPHP/PHP 8.4 with Caddy; vercel.json selects Vercel's Container framework. The configured destination scope is itdddjuliusgmailcoms-projects. Follow DEPLOYMENT.md for Git or CLI deployment. No deployment or account modification has been performed.

A container build requires a Vercel account with Container access. The current runtime is beta; account availability and pricing should be reviewed in that account. The archived vercel-php custom runtime is unnecessary. Docker is infrastructure around the requested PHP/HTML/CSS/JavaScript application; it introduces no additional application language.

## Documentation and QA

Both navigation bars open the updated Markdown documents. The original design PDF remains accessible, and LYNXHAN-Guide.pdf covers this release. Refresh embedded documentation with php bundle-docs.php. Optional JavaScript development checks run with node --test tests/*.cjs. PHP HTTP tests use php or PHP_BINARY. Local fictional QA routes require LYNXHAN_QA=1 and are excluded from the production container.

UPSTREAM-README.md preserves the original repository README. The notes below retain its feature explanations and limitations, with newer hosting instructions above taking precedence over its earlier development commands.

## Original qa6 feature notes


Ask with evidence no longer opens Retrieval trace. Local retrieval and PDF cross-reference traversal still run internally. Instead, a Processing question window opens in the viewport centre with a rotating gold circle. It can be pinned, dragged and scrolled. On completion or failure the circle stops; unpinned progress windows close automatically, while pinned ones retain a finished message. Closing a progress window does not cancel the network request.

Submitted questions remain in the editable draft. Reuse question, Repeat last question and Question history restore earlier prompts without automatically sending them. Copy question, Copy answer, Paste into question and Clear draft support iterative work. Ctrl+Enter or Command+Enter submits. Native selection, context menus and keyboard copy/paste remain available. Clipboard denial displays a selectable-text fallback for copying and native-paste guidance. The next question can be drafted while a request is running. Changes made to that draft are not overwritten on completion. Include previous question as context can be disabled for independent questions; the last two successful questions are also supplied as conversation metadata. The current request uses the key/provider/model saved before submission.

## Why the quotation message occurred
The old message “An answer citation is not an exact excerpt of the retrieved evidence.” was produced by the application's citation validator, not by Groq's HTTP API. Groq or another model generates a JSON claim plus a source ID and quotation. A model can paraphrase, shorten, join disconnected phrases, change punctuation, invent text, or attach a real quote to the wrong source ID. PDF extraction can also contain unusual line breaks. The validator then rejects it because it cannot locate the purported quote in the named retrieved record.

Example: evidence says “The recovery time objective is 4 hours.” A model writes “Recovery is guaranteed within four hours.” inside its quote field. That may look similar but is not an exact excerpt and adds a guarantee. qa6 never accepts it as a quotation.

## Citation recovery
Whitespace and case differences are matched back to actual source bytes; displayed quotes are restored from the evidence. Unsupported source IDs or paraphrased quotations remain invalid. The app asks the same selected provider once to correct its JSON and verbatim quotations. A second failure withholds invalid claims. If valid claims remain, only those are shown with a warning; otherwise the answer becomes explicitly labelled Retrieved source excerpts. These exact excerpts may not fully answer the question and are not presented as generated analysis. Missing/empty claims use an insufficient-evidence response. Network, quota and credential errors remain visible and retain the draft for retry. This does not guarantee semantic truth: a matching quote verifies textual provenance, not whether every inference follows from it.

## Eight providers and additional engines
Original Groq, OpenAI and DeepSeek integrations are retained. Five additional adapters are supplied:

| Provider | Access distinction | Setup |
| --- | --- | --- |
| OpenRouter | Free router / free model variants are rate-limited; paid models also exist | Create your key; start with openrouter/free |
| SambaNova | Free tier when no payment method is linked; preview limits apply | Create a SambaCloud account and API key |
| NVIDIA NIM | Rate-limited trial inference, not unlimited production access | Create a Build account and endpoint API key |
| Cloudflare Workers AI | 10,000 Neurons/day free allocation; certain models require paid billing | Create account, obtain Account ID and Workers AI token |
| Cerebras | Optional $5 trial, 30-day expiry, verified payment method required; no ongoing free tier | Create account and review activation terms yourself |

These are hosted services offering access to open-weight/open-source model families. The provider service itself is not necessarily open source; model licences differ. This is not a claim that every service/model is free or that all possible AI systems have been enumerated. No provider accounts were created on your behalf. Signup may require identity verification and acceptance of terms. AI-CONFIG supplies signup and official documentation links for all five. It does not sign agreements or acquire keys automatically.

## Configure an AI engine
Open AI-CONFIG to select a built-in engine, read its access conditions, or add a custom engine. For Cloudflare first save the 32-character Account ID; its fixed API host is constructed from that value. A custom engine needs a name, trusted base URL, compatible chat or Responses protocol, and one or more exact text-model IDs. Confirm trust before adding it. Configuration saves without making a request. Custom endpoint definitions are persisted locally without keys. They are append-only in this release; add a new definition to use another endpoint or catalogue.

After selecting an engine, enter its API key and choose a model, or enter an exact model ID manually. Save settings records that choice without calling a model-list endpoint. This avoids model-discovery failures blocking chat. The status explicitly says that account access/generation is not yet tested. Refresh models optionally requests the provider's model list; unsupported or blocked lists do not prevent manual saving. Not every account-listed text model necessarily supports this chat endpoint; correct the selection if generation rejects it. There is no fabricated minimum model count and no guarantee of access to every model.

Keys are isolated per provider. They remain in memory unless Remember key on this device is selected; persistent storage is readable by scripts on the same browser origin and should be avoided on shared devices. Forget key removes the selected provider's stored credential. No keys are included in exports or the ZIP. Custom destinations receive the selected key and retrieved excerpts when you explicitly ask; use trusted endpoints only. HTTPS is required except loopback HTTP for local development. Credentials are omitted from browser fetches and redirects rejected. There is no automatic switch to another provider and no silent forwarding to a public proxy. Browser CORS can block a provider even with a valid key; use a provider-approved browser endpoint or an organisation-controlled compatible gateway as a custom engine.

## Documents and evidence
Upload a searchable PDF, PPTX and XLSX, one of each, individually or together. Limits remain 30 MB per file, 65 MB per batch, up to 100 PDF pages, 250 slides, and bounded Office archive expansion. Legacy PPT/XLS needs conversion. Parsing occurs in the browser. PDF numbered sections retain page ranges and references; bounded traversal follows reference chains and stops cycles. Presentation slides include speaker notes where present. Spreadsheet records identify sheets and ranges. Scanned PDFs need OCR before local ingestion.

Click Evidence or a document record to inspect extracted content, edit review text and append notes. Save explicitly. Original bytes remain unchanged. Edits are labelled REVIEW EDIT and added records USER-ADDED CONTENT; they are not vendor-original statements. Review edits are session-only; export before closing. Replacing reviewed files is guarded. Source citation buttons open the evidence editor with the matching passage. Original file downloads remain available.

## Other retained functions
Sheet calculator uses local numeric cells and cached values. It does not recalculate formulas or infer currency conversions. Editing worksheet text blocks stale cached calculations until restored or re-uploaded. URL PROCESS extracts identifiable links from one browser-fetchable page. If fetching is blocked, use the pasted-HTML fallback. Record windows embed the URL where permitted, with an original-site fallback. This is not a complete unrestricted crawler.

Fixed header/footer links open gold-styled Markdown documentation. Contact displays https://raiiarcomio.com/contact2 with an original link fallback. English is default; Arabic/RTL, French and Spanish translate the original shell. New technical controls and documentation remain English. Original gold design PDF is retained as historical architecture material, not an updated specification of qa6 features.

## QA and limitations
Run `npm test`. QA-results.txt records the result. Automated tests exercise the retained retrieval, quotation, calculator, review, upload transactions and settings alongside new citation correction, bounded retry, exact-excerpt fallback, endpoint validation and all five additional request adapters. Browser QA uses an explicit fictional local provider with delayed responses to test real UI flows without sending RFP data externally. Live generation with third-party providers has not been tested because no user API keys were supplied. See TESTS.md for exact results. Tests do not guarantee changing provider availability, pricing, CORS, model compatibility or every browser.

## Official research sources
Checked 28 November 2026; conditions can change.
- https://openrouter.ai/docs/api_reference/limits
- https://docs.sambanova.ai/docs/en/models/rate-limits
- https://docs.sambanova.ai/docs/en/get-started/quickstart
- https://docs.nvidia.com/ai-workbench/reference/faq
- https://docs.api.nvidia.com/nim/reference/llm-apis
- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/
- https://inference-docs.cerebras.ai/support/rate-limits
- https://inference-docs.cerebras.ai/api-reference/models/list-models

## Files and maintenance
Deploy dist as supplied with vendor bundles and licence notices. `answer-audit.js` handles safe citation recovery; `ai.js` holds provider protocol adapters; `app.js` manages the interface. `tests` contains dependency-free Node tests and fictional QA support. Refresh bundled documentation with `node bundle-docs.mjs`. Original Python scripts are optional development utilities for design/fixture generation, never required by the application runtime. Do not ship real keys or confidential test documents in source control.
