"""patchlib: edit the split game by text anchors, the same way the old patch scripts edited index.html.
    import sys; sys.path.insert(0,'tools'); from patchlib import Game
    G=Game('.')                    # repo root (index.html + js/*.js)
    if G.has('mypatch 2026-12-20'): print('already patched'); raise SystemExit
    G.rep("old text", "new text")  # the old text must appear exactly once in index.html + js/*.js (or pass file='js/x.js')
    G.save()                       # then: python3 tools/ship.py NNN
An anchor that is not found (or found twice) stops the patch with the file list, nothing is written."""
import os, glob
class Game:
    def __init__(s,root='.'):
        s.root=root; s.files=['index.html']+sorted(os.path.relpath(p,root) for p in glob.glob(os.path.join(root,'js','*.js')))
        s.txt={f:open(os.path.join(root,f),encoding='utf-8').read() for f in s.files}; s.dirty=set()
    def has(s,needle): return any(needle in t for t in s.txt.values())
    def where(s,needle): return [f for f,t in s.txt.items() if needle in t]
    def rep(s,a,b,file=None,count=1):
        hits=[(f,s.txt[f].count(a)) for f in ([file] if file else s.files) if a in s.txt[f]]
        n=sum(c for _,c in hits)
        if n!=count: raise SystemExit('anchor found %d times (want %d): %r in %s'%(n,count,a[:80],hits))
        for f,_ in hits: s.txt[f]=s.txt[f].replace(a,b); s.dirty.add(f)
    def append(s,file,text): s.txt[file]=s.txt.get(file,'')+text; s.dirty.add(file)
    def save(s):
        for f in sorted(s.dirty): open(os.path.join(s.root,f),'w',encoding='utf-8').write(s.txt[f]); print('wrote',f)
