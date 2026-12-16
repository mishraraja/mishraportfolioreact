"""Download official sources for local review; never republishes question papers."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import urllib.request
from pypdf import PdfReader
from research_gate_sources import SOURCES

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'tmp' / 'gate'

def download(item):
    name, suffix, relative = item
    target = DEST / (name + '-' + suffix + '.pdf')
    if not target.exists():
        req = urllib.request.Request('https://gate2026.iitg.ac.in/doc/download/' + relative, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=45) as response:
            target.write_bytes(response.read())
    reader = PdfReader(target)
    target.with_suffix('.txt').write_text('\n'.join(page.extract_text(extraction_mode='layout') for page in reader.pages), encoding='utf-8')
    return name + ' ' + suffix + ': ' + str(len(reader.pages)) + ' pages'

if __name__ == '__main__':
    DEST.mkdir(parents=True, exist_ok=True)
    jobs = [(name, suffix, pair[i]) for name, pair in SOURCES.items() for i, suffix in enumerate(('paper', 'key'))]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for result in pool.map(download, jobs):
            print(result)
