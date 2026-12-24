#!/usr/bin/env python3
"""Refresh the ?h= content hash on the website's own .js and .css links.
The server tells browsers to keep those files for 30 days, so run this after every change to one of them:
    python3 site/tools/hash.py
"""
import hashlib, pathlib, re

SITE = pathlib.Path(__file__).resolve().parent.parent

def link(m):
    h = hashlib.sha1((SITE / m[2]).read_bytes()).hexdigest()[:10]
    return f'{m[1]}{m[2]}?h={h}"'

for page in sorted(SITE.glob('*.html')):
    old = page.read_text(encoding='utf-8')
    new = re.sub(r'((?:src|href)=")([\w./-]+\.(?:js|css))(?:\?h=\w+)?"', link, old)
    if new != old:
        page.write_text(new, encoding='utf-8')
        print('updated', page.name)
