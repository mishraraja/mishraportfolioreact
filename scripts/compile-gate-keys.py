"""Compile factual marking metadata from locally reviewed official PDF keys.
Run research-gate.py first. Stems and diagrams remain on official sites.
"""
from pathlib import Path
import json
import re
from pypdf import PdfReader
from research_gate_sources import SOURCES

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://gate2026.iitg.ac.in/doc/download/'
papers = []
for name, (paper_path, key_path) in SOURCES.items():
    text = (ROOT / 'tmp/gate' / (name + '-key.txt')).read_text(encoding='utf-8')
    rows = re.findall(r'^\s*(\d+)\s+(\d+)\s+(MCQ|MSQ|NAT)\s+(GA|CS(?:-?[12])?)\s+(.+?)\s+([12])\s*$', text, re.M)
    assert len(rows) == 65, (name, len(rows))
    questions = []
    page_map = {}
    for page_no, page in enumerate(PdfReader(ROOT / 'tmp/gate' / (name + '-paper.pdf')).pages, 1):
        page_text = page.extract_text(extraction_mode='layout')
        page_text = re.sub(r'Q\.\s*\d+\s*[–−-]\s*Q\.?\s*\d+[^\n]*', '', page_text)
        for match in re.finditer(r'Q\.\s*(\d+)\b', page_text):
            number = int(match.group(1))
            if 1 <= number <= 65:
                page_map.setdefault(number, page_no)
    for n, session, kind, section, key, marks in rows:
        number = int(n)
        mta = key.strip() == 'MTA'
        if mta:
            answer = []
        elif kind == 'NAT':
            first = re.split(r'\s+or\s+', key.strip(), flags=re.I)[0]
            answer = [float(x) for x in re.split(r'\s+to\s+', first)]
            if len(answer) == 1:
                answer *= 2
            assert len(answer) == 2 and answer[0] <= answer[1], key
        else:
            answer = sorted(re.findall(r'[A-D]', re.split(r'\s+or\s+', key)[0]))
            assert answer and len(answer) == len(set(answer)), key
        q = dict(id=name+'-q'+n, number=number, type=kind, chapter='aptitude' if section == 'GA' else 'cs', marks=int(marks), answer=answer, mta=mta, page=page_map.get(number, 1))
        if re.search(r'\s+or\s+', key, re.I):
            parts = re.split(r'\s+or\s+', key, flags=re.I)
            if kind == 'NAT':
                variants = [[float(x) for x in re.split(r'\s+to\s+', part.strip())] for part in parts]
                q['answerVariants'] = [a if len(a) == 2 else a*2 for a in variants]
            else:
                q['answerVariants'] = [sorted(re.findall(r'[A-D]', part)) for part in parts]
        questions.append(q)
    assert [q['number'] for q in questions] == list(range(1, 66))
    assert sum(q['marks'] for q in questions) == 100
    papers.append(dict(id=name, title='GATE '+name[:4]+' '+name[5:].upper().replace('CS1','CS-1').replace('CS2','CS-2'), year=int(name[:4]), kind='official', minutes=180, paperUrl=BASE+paper_path, keyUrl=BASE+key_path, sourceUrl='https://gate2026.iitg.ac.in/QPs-answer-keys.html' if name.startswith('2026') else 'https://gate2026.iitg.ac.in/download.html', checked='2026-12-14', questions=questions))
(ROOT / 'src/gate/papers.json').write_text(json.dumps(papers, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print('Compiled', len(papers), 'papers and', sum(len(p['questions']) for p in papers), 'marking records.')
