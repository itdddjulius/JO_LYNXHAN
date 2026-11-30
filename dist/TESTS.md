# JO / QA record — qa6

28 November 2026. Run `npm test`; exact output is in QA-results.txt.

## Automated scope
All 37 Node test cases pass (50 check groups, because 14 core checks share one case). The original 22 Node cases remain, updated for eight providers and local saving without mandatory model discovery. New cases test citation canonicalisation, invented IDs/quotes, one correction attempt, safe excerpt fallback, malformed JSON, network failure propagation, withholding a whole claim with an invalid source, empty claims, five provider request contracts, custom endpoint/protocol validation, missing-key/unconfigured-host blocking and question-handler cleanup.

The 14 original core checks are grouped inside one Node case. Test counts are reported from the actual runner output; transport for external provider contracts is mocked. No user credentials or documents are used.

## Browser checks performed
- Added a custom local fictional engine and selected its models through AI-CONFIG; saved a session key without model-discovery dependence.
- Loaded fictional evidence and asked a question. Observed a centred progress circle with no Retrieval trace window.
- Pinned the progress window; it remained after completion with the spinner removed.
- A deliberately invalid first quote triggered correction and a valid second answer/citation appeared.
- Two deliberately invalid replies produced Retrieved source excerpts, with the invented claim withheld.
- Edited the next draft during a request and verified it survived completion.
- Repeat last question, copy, clear and paste restored the submitted question; Question history showed submitted prompts.
- A simulated HTTP 503 cleared the unpinned progress window, retained the draft and re-enabled asking.

- Uploaded the actual fictional PDF/PPTX/XLSX fixture files: all three parsed successfully into 8 records.
- Both navigation bars opened all five updated qa6 Markdown documents; both Contact controls rendered the actual contact form. English, Arabic/RTL, French and Spanish shell selection passed.

## Verification limits
Third-party generation remains unverified without account keys. Browser tests use the documented fictional QA routes on the local development server; these are absent from the static production deployment. Provider quotas, CORS, model compatibility, signup eligibility and billing cannot be guaranteed by mocked tests. Document parsing components are retained; original core/review/upload regression tests pass. The design PDF is unchanged historical material. This record is bounded QA evidence, not a claim that every external service and browser condition has been tested.
