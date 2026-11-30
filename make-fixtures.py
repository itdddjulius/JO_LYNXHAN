from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from openpyxl import Workbook
p=Path(__file__).parent/'dist/sample';p.mkdir(exist_ok=True)
c=canvas.Canvas(str(p/'Demo-RFP.pdf'))
for i,(title,body) in enumerate([
('1.1 Recovery overview','Recovery commitments apply subject to conditions. See Section 2.3 for targets. See Section 4.2 for commercial terms.'),
('2.3 Recovery targets','The recovery time objective (RTO) is 4 hours. The recovery point objective (RPO) is 15 minutes. See Section 3.1 for exclusions.'),
('3.1 Recovery exclusions','Customer networks and planned maintenance are excluded. See Section 1.1 for the overview.'),
('4.2 Commercial terms','Year-one base price is GBP 100,000 excluding VAT. Optional training costs GBP 5,000 and is not included in the base price.')]):
 c.setFillColor(HexColor('#11120f'));c.rect(0,0,600,850,fill=1,stroke=0);c.setFillColor(HexColor('#d7b45a'));c.setFont('Helvetica-Bold',15);c.drawString(45,790,'JO / JOLYNXHAN — FICTIONAL RFP');c.drawString(45,735,title);c.setFillColor(HexColor('#f5f1e8'));c.setFont('Helvetica',11)
 import textwrap
 for j,line in enumerate(textwrap.wrap(body,76)):c.drawString(45,690-j*19,line)
 c.drawString(45,45,f'Fictional demonstration only | {i+1} / 4');c.showPage()
c.save()
prs=Presentation();s=prs.slides.add_slide(prs.slide_layouts[1]);s.background.fill.solid();s.background.fill.fore_color.rgb=RGBColor.from_string('11120F');s.shapes.title.text='Vendor proposal highlights';s.placeholders[1].text='Year-one base: GBP 100,000\nRecovery objectives: RTO 4 hours; RPO 15 minutes'
for sh in s.shapes:
 if sh.has_text_frame:
  for para in sh.text_frame.paragraphs:
   for run in para.runs:run.font.color.rgb=RGBColor.from_string('D7B45A');run.font.size=Pt(26)
s.notes_slide.notes_text_frame.text='The headline excludes optional training and VAT. Recovery excludes customer networks and planned maintenance. See the response PDF for conditions.'
prs.save(p/'Demo-Deck.pptx')
w=Workbook();ws=w.active;ws.title='Pricing';ws.append(['Item','Year','Category','Amount GBP','Notes']);ws.append(['Subscription',1,'Base',80000,'Excludes VAT']);ws.append(['Implementation',1,'Base',20000,'Excludes VAT']);ws.append(['Training',1,'Optional',5000,'Excludes VAT']);ws2=w.create_sheet('Timeline');ws2.append(['Milestone','Week']);ws2.append(['Kickoff',1]);ws2.append(['Go live',12]);w.save(p/'Demo-Data.xlsx')
