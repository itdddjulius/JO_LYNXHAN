> LYNXHAN_DOCKERqa: current hosting instructions are in Deployment and README. Docker Compose uses PHP; Vercel uses the complete browser application as static assets. Earlier Container/Vercel instructions are superseded.

# LYNXHAN - User guide

PHP-hosted release, 30 November 2026. Start with php -S 127.0.0.1:8080 -t dist router.php and open http://localhost:8080. Deployment and Feature map are available in both navigation bars. Original browser functionality is retained.

# JO / User guide — qa6

1. Load your PDF, PPTX and XLSX or Load example.
2. Open AI-CONFIG. Select an engine, read pricing/free-tier conditions and follow its signup/key link. Create and verify accounts yourself. For Cloudflare save the Account ID first. Add a trusted compatible engine with its base URL, protocol and model IDs if desired.
3. Enter a key, select a model or enter an exact model ID, then Save settings. Refresh models is optional. Saving is local and does not verify credentials or generation access.
4. Enter a question and Ask with evidence, or use Ctrl/Command+Enter. A centred progress circle appears. Pin it to keep the finished window; unpinned progress closes automatically. Retrieval trace is not shown.
5. Read the answer and its citations. Automatic correction retries once if quotations do not match. Retrieved source excerpts is a labelled fallback, not a generated answer.
6. Your draft remains. Edit it or use Repeat last question, Reuse question or Question history. Copy question / Copy answer and Paste into question support iterative prompts. Native keyboard paste works if clipboard permission is blocked. Clear draft clears only the editor.
7. Draft the next question during processing. It is retained. Switch off Include previous question as context to make retrieval independent. Earlier successful questions are still supplied as conversation metadata.
8. Inspect/edit evidence and save review overlays explicitly. Export review/transcript before leaving; evidence and question history are session-only.

The progress window's Close button hides it; it does not cancel the provider request. Network errors keep the draft and restore the Ask button. No provider is silently substituted. Browser CORS and provider quotas may still prevent generation. See README for free-tier/trial distinctions and privacy details.
