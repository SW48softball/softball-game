#!/usr/bin/env python3
"""photos_split.py (lazy2 2026-12-14): players/photos.js stays the ONE place to add video-board photos (same format as
before: window.__PHOTOS_X = {name: data-url}, window.__PHOTOS_XX = {name: [extra data-urls]}), but the game no longer loads
it. This splits it into players/photos/<slug>.js, one small file per player, loaded only when that player comes up.
tools/ship.py runs this automatically. Usage: python3 tools/photos_split.py"""
import os, re, json, glob
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def parse(src, var):
    m=re.search(r'window\.'+var+r'\s*=\s*', src)
    if not m: return {}
    dec=json.JSONDecoder(); obj,_=dec.raw_decode(src[m.end():]); return obj
def slug(n): return re.sub(r'[^a-z0-9]+','_',n.lower()).strip('_')
def run():
    src=open(os.path.join(ROOT,'players','photos.js'),encoding='utf-8').read()
    X=parse(src,'__PHOTOS_X'); XX=parse(src,'__PHOTOS_XX')
    out=os.path.join(ROOT,'players','photos'); os.makedirs(out,exist_ok=True)
    idx={}; keep=set()
    for name in sorted(set(X)|set(XX)):
        s=slug(name); idx[name]=s; keep.add(s+'.js')
        body='/* made by tools/photos_split.py from players/photos.js: edit that file, not this one */\nwindow.__photoGot&&window.__photoGot('+json.dumps(name)+','+json.dumps(X.get(name))+','+json.dumps(XX.get(name) or [])+');\n'
        p=os.path.join(out,s+'.js')
        if not os.path.exists(p) or open(p,encoding='utf-8').read()!=body: open(p,'w',encoding='utf-8').write(body)
    for p in glob.glob(os.path.join(out,'*.js')):
        if os.path.basename(p) not in keep: os.remove(p)
    return idx
if __name__=='__main__': print(len(run()),'player photo files')
