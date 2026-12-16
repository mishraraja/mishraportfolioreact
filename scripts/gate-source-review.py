"""Local editorial helper: inspect official text and render pages for verification."""
import argparse
import json
import re
from pathlib import Path
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('paper')
parser.add_argument('--first', type=int, default=1)
parser.add_argument('--last', type=int, default=65)
parser.add_argument('--render', type=int, nargs='*')
args = parser.parse_args()
path = ROOT / 'tmp/gate' / (args.paper + '-paper.pdf')
reader = PdfReader(path)
if args.render:
    import pypdfium2 as pdfium
    from PIL import Image, ImageDraw
    doc = pdfium.PdfDocument(path)
    pages = []
    for n in args.render:
        page = doc[n-1].render(scale=1.45).to_pil().convert('RGB')
        page.save(ROOT / 'tmp/gate' / (args.paper + '-page-' + str(n) + '.png'))
        page.thumbnail((680, 1000))
        pages.append((n, page))
    for start in range(0, len(pages), 3):
        group = pages[start:start+3]
        canvas = Image.new('RGB', (680*len(group), 1040), 'white')
        draw = ImageDraw.Draw(canvas)
        for i, (n, page) in enumerate(group):
            draw.text((i*680+15, 10), args.paper + ' / PDF page ' + str(n), fill='black')
            canvas.paste(page, (i*680, 35))
        canvas.save(ROOT / 'tmp/gate' / (args.paper+'-review-'+str(start//3)+'.png'))
else:
    text = '\n'.join(p.extract_text(extraction_mode='layout') for p in reader.pages)
    text = re.sub(r'Q\.\s*\d+\s*[–−-]\s*Q\.?\s*\d+[^\n]*', '', text)
    matches = list(re.finditer(r'Q\.\s*(\d+)\b', text))
    paper = next(p for p in json.loads((ROOT/'src/gate/papers.json').read_text()) if p['id']==args.paper)
    for i, match in enumerate(matches):
        number = int(match.group(1))
        if args.first <= number <= args.last:
            q = paper['questions'][number-1]
            body = text[match.end():matches[i+1].start() if i+1<len(matches) else len(text)]
            body = re.sub(r'GATE 20\d\d[^\n]*|Page \d+ of \d+|Organising Institute:[^\n]*|Organizing Institute:[^\n]*', '', body)
            print('\n### Q'+str(number)+' key='+str(q['answerVariants'] if 'answerVariants' in q else q['answer'])+' page='+str(q['page']))
            print(re.sub(r'\s+', ' ', body).strip())
