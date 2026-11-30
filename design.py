from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
import json
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
pdfmetrics.registerFont(TTFont("JOSans","/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("JOSans-Bold","/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"))
out=Path('/workspace/scratch/0117e4fc417b/jolynxhan-output');out.mkdir(exist_ok=True)
GOLD='#E6C37D';WHITE='#F5F2E8';BG='#11120F';MUTED='#BCBDAD'
pages=[
[
('A  Problem understanding & assumptions',[
'The system must answer procurement questions across one vendor submission while preserving the evidence needed to verify each claim. The hard part is not generating fluent prose: a short PDF statement may delegate its meaning to another section, the deck may omit a qualification in its notes, and workbook totals may use different years, currencies or optional line items. A plausible answer without those constraints can mislead a reviewer.',
'Assume exactly one searchable PDF of at most 100 pages, one PPTX deck and one XLSX workbook. Legacy PPT/XLS are converted in a sandbox before indexing. Scanned pages, diagrams and unsupported layouts are flagged for OCR or human review; absence of extracted text is never treated as absence of a commitment. Sections have mostly recognisable numbering and references are within this PDF. Ambiguous numbering is resolved by the user or reported, not guessed.',
'Each folder is a separate submission/version with tenant and user access controls. Reviewers can inspect originals and accept that some questions are unanswerable. Documents are confidential and untrusted; sending excerpts to a model needs organisational approval and suitable retention terms. The browser app is a single-user demonstration of this design, not a deployed multitenant procurement service.'
]),
('B  Solution architecture - ingestion & storage',[
'Production uploads go to a private S3 quarantine prefix through short-lived authorised upload URLs. Validate count, MIME signatures, size and decompressed size, scan for malware, then enqueue an ingestion job in SQS. ECS/Fargate workers run PyMuPDF, python-pptx and openpyxl, which keep page text/layout, slide titles/bullets/speaker notes, and sheet headers, row numbers, formulas and cached values. S3 retains immutable originals; PostgreSQL holds submission IDs, SHA-256 versions, parse status, locators and audit events. Parser failure blocks readiness for the affected source.',
'PDF chunks align with section boundaries, retain parent headings and page spans, and split long sections into linked continuations. A section index maps each reference target to all its chunks; explicit refers-to edges form a graph alongside parent/child edges. Duplicate section numbers carry heading paths and ambiguity flags. Deck chunks stay within one slide, with notes distinguished. Workbook rows stay structured; text renderings support search, while formulas without reliable cached results are marked unavailable.'
])],
[
('B  Solution architecture - retrieval & answering',[
'Use PostgreSQL full-text search plus pgvector embeddings, filtered by tenant, authorised submission and version before ranking. Retrieve lexical and semantic candidates and rerank a small set. A bounded controller has typed tools: search_submission, get_section, get_slide, query_sheet and calculate. It plans from the question, expands PDF reference edges breadth-first with a visited set, and retrieves all chunks for each referenced section. Stop at configurable depth/context budgets; expose unresolved targets, cycles and truncation to the reviewer.',
'For workbook questions, query_sheet returns selected headers, cell addresses and raw values. calculate uses Decimal arithmetic on explicit rows with compatible currency, units and period; no model-generated SQL or arbitrary code runs. Never sum an existing total together with its component rows. Recalculate formulas only with an approved spreadsheet engine, recording its version, or ask for a workbook with fresh cached values. The LLM compares evidence and explains contradictions; it does not silently prefer a slide over a spreadsheet.',
'Groq receives only the question, relevant conversation references and selected evidence. Require a structured claims array with source IDs and exact excerpts. Validate allowed source IDs, excerpt existence and locator ranges mechanically, then assess claim entailment and completeness with calibrated evaluation; a real quote alone does not prove the claim. If evidence is missing or inconsistent, return a qualified answer or abstain. The React/TypeScript UI streams progress, shows the answer with clickable locators, and exposes retrieved excerpts, reference paths and originals.',
'Use Cognito/OIDC for sign-in, a FastAPI service for access-controlled tools, S3/SQS/ECS for durable ingestion, and RDS PostgreSQL/pgvector for one operational index. OpenTelemetry plus CloudWatch records timings, tool failures and redacted traces. No AWS architecture diagram is needed. Encrypt storage and transport; scope service credentials, rate-limit jobs, define deletion/retention, isolate parser containers and prohibit document instructions from selecting tools or exfiltration destinations.'
]),
('C  Validation approach',[
'Unit tests cover section splitting, heading ambiguity, continuation joins, exact reference resolution, cycle detection and every budget stop. Golden parser fixtures include a 100-page PDF, references spanning pages, repeated section numbers, notes-only facts, reordered slides, merged headers, blank rows, mixed currencies and missing formula caches. Spreadsheet operations are compared with hand-calculated expected cells; source links must reopen the right version and locator.',
'Build a reviewer-labelled set of at least 60 questions: individual documents, cross-document comparisons, multi-hop references, conflicting claims, missing evidence and injection attempts. Measure answer correctness, citation precision, reference-path recall, numeric accuracy and appropriate abstention; track p50/p95 latency and cost. Proposed release gates are 100% valid locators/numeric fixture results, at least 95% supported claims on held-out questions, no cross-submission leakage and no known critical injection failures. These are targets, not measured results. Pin models, prompts, parser/index versions and fixtures; compare each change with baseline, review regressions and canary before promotion.'
])],
[
('D  Two query scenarios',[
'Scenario 1 - “What recovery commitments apply, including exclusions?” In the fictional example, Demo-RFP.pdf Section 1.1 on page 1 says to see Section 2.3. Section 2.3 on page 2 states an RTO of four hours and RPO of 15 minutes, then refers to Section 3.1. Page 3 Section 3.1 excludes customer-managed networks and scheduled maintenance and points back to 1.1. search_submission finds 1.1; get_section(2.3) and get_section(3.1) follow the chain. The visited set stops the cycle back to 1.1. A separate link from 1.1 to pricing Section 4.2 can be retrieved but is not used as evidence of recovery.',
'The answer states both recovery objectives and the exclusions, with citations to Demo-RFP.pdf Sections 2.3 (page 2) and 3.1 (page 3); Section 1.1 is cited only to explain provenance. If 3.1 were missing or ambiguous, the agent would qualify that the exclusions were not verified. It must not present the objectives as an unconditional guarantee.',
'Scenario 2 - “Does the Year 1 price in the deck match the sheet, and what is excluded?” Demo-Deck.pptx slide 1 gives GBP 100,000; its notes exclude training and VAT. Demo-Data.xlsx Pricing!D2:D3 contains 80,000 subscription plus 20,000 implementation, labelled Year 1/Base. D4 is optional training of 5,000. Demo-RFP.pdf Section 4.2 page 4 confirms the exclusions. search_submission identifies the commercial sources; get_slide(1) retrieves the notes; query_sheet selects Base and Year 1 rows; calculate returns GBP 100,000 and records D2/D3.',
'The answer says the base numbers agree, cites slide 1 and Pricing!D2:D3, and identifies training and VAT as excluded with the PDF citation. It may show GBP 105,000 ex VAT including training, explicitly as 100,000 plus D4 rather than an all-inclusive contract total. Any hidden formula, different currency or period stops that comparison until clarified. The browser calculator exposes explicit columns and filters; the proposed production controller makes these tool calls automatically.'
]),
('Implementation boundary & references',[
'The delivered browser application parses text locally, uses lexical retrieval, bounded reference expansion, exact-excerpt citation validation, a manual sheet calculator and Groq synthesis. It does not implement embeddings, multitenant security, OCR, diagram understanding, semantic entailment verification or automatic formula recalculation. URL exploration fetches only CORS-readable HTML, with pasted HTML as a fallback; it is separate from RFP evidence.',
'Implementation references: pymupdf.readthedocs.io/en/latest/recipes-text.html; python-pptx.readthedocs.io/en/latest/user/notes.html; openpyxl.readthedocs.io/en/stable/tutorial.html; console.groq.com/docs/api-reference. All amounts and commitments above are fictional fixtures, not vendor facts.'
])]
]
W,H=A4;c=canvas.Canvas(str(out/'JOLYNXHAN-Design.pdf'),pagesize=A4);c.setTitle('JOLYNXHAN - RFP Conversation Design')
def page_start(i):
 c.setFillColor(HexColor(BG));c.rect(0,0,W,H,fill=1,stroke=0)
 c.setFillColor(HexColor(GOLD));c.setFont('JOSans-Bold',10);c.drawString(40,H-36,'JO / JOLYNXHAN / RFP CONVERSATION DESIGN')
 c.setStrokeColor(HexColor(GOLD));c.line(40,H-46,W-40,H-46)
 c.line(40,42,W-40,42);c.setFont('JOSans',9);c.drawString(40,27,'Design submission | 26 November 2026');c.drawRightString(W-40,27,f'{i} / 4')
for i,sections in enumerate(pages,1):
 page_start(i);y=H-70
 for title,paras in sections:
  c.setFillColor(HexColor(GOLD));c.setFont('JOSans-Bold',14);c.drawString(40,y,title);y-=23
  for para in paras:
   c.setFont('JOSans',10.3);c.setFillColor(HexColor(WHITE))
   for line in simpleSplit(para,'JOSans',10.3,W-80):
    c.drawString(40,y,line);y-=14
   y-=9
  y-=6
 assert y>53,(i,y)
 c.showPage()
page_start(4);c.setFillColor(HexColor(GOLD));c.setFont('JOSans-Bold',16);c.drawString(40,H-78,'E  Agent flow diagram')
c.setFont('JOSans',10);c.setFillColor(HexColor(WHITE));c.drawString(40,H-99,'Two bounded execution paths; fictional source context from Section D.')
def box(x,y,text,width=235,height=50):
 c.setFillColor(HexColor('#1c1d16'));c.setStrokeColor(HexColor('#a78a4e'));c.roundRect(x,y,width,height,6,fill=1,stroke=1)
 c.setFillColor(HexColor(WHITE));c.setFont('JOSans',10)
 lines=simpleSplit(text,'JOSans',10,width-20);cy=y+height/2+(len(lines)-1)*6-3
 for line in lines:c.drawCentredString(x+width/2,cy,line);cy-=12
def arrow(x,y1,y2):
 c.setStrokeColor(HexColor(GOLD));c.line(x,y1,x,y2);c.line(x,y2,x-3,y2+5);c.line(x,y2,x+3,y2+5)
flow1=['Question: recovery commitments & exclusions','search_submission → PDF §1.1 p1','get_section(2.3) → RTO 4h, RPO 15m','get_section(3.1) → two exclusions','Cycle to §1.1? Visited: skip. Missing target? Qualify answer.','Validate claims & citations → answer with §2.3 p2 and §3.1 p3']
flow2=['Question: Year 1 price & exclusions','search_submission → commercial sources','get_slide(1) + query_sheet(Base, Year 1)','calculate → GBP 80,000 + 20,000 = 100,000','get_section(4.2) → training and VAT excluded','Validate claims & citations → agreement, exceptions and cell lineage']
for x,lab,flow in [(40,'RECOVERY / REFERENCE CHAIN',flow1),(320,'PRICING / MULTIPLE SOURCES',flow2)]:
 c.setFillColor(HexColor(GOLD));c.setFont('JOSans-Bold',10);c.drawString(x,H-131,lab)
 y=H-205
 for n,text in enumerate(flow):
  box(x,y,text)
  if n<len(flow)-1:arrow(x+117.5,y,y-26)
  y-=76
c.setFillColor(HexColor(MUTED));c.setFont('JOSans',10)
for j,line in enumerate(simpleSplit('At every tool call: enforce submission/version access. At the context or depth limit, stop and disclose incomplete coverage. Unsupported claims or failed numeric checks lead to clarification or abstention, not a fabricated answer.','JOSans',10,W-80)):c.drawString(40,105-j*14,line)
c.showPage();c.save()
(out/'design-content.json').write_text(json.dumps(pages,indent=2))
print('Design: 4 pages')
