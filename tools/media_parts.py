#!/usr/bin/env python3
"""media_parts.py (2026-12-29): splits the big picture files so a page loads only the pictures it shows. ship.py runs it.
  Edit media/batter-screen.js, media/field3d.js, media/champ-ads.js and media/turf-colours.js as before: the game itself loads only media/parts/, made here.
- parts/batter-screen.js, parts/field3d.js, parts/champ-ads.js   what every game shows (loaded at the start)
- parts/ground.js        the plain grass and dirt pictures, for fields that don't bring their own (window.__lateMedia, js/field3d.js)
- parts/night-board.js   the old night park: its video board logos and its flat backdrop
- parts/flat.js          flat stand-in fielders, only when the 3D players can't load
- parts/turf-pics.js     the little pictures in the Turf menu, loaded when that menu is opened
Left out of all of them (LEAVE): photos that load one by one from players/photos/, a doubled picture, and the two Champions ads that ended Dec 19 2026."""
import os, re, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F=lambda *n:['field3d_33_%d'%i for i in n]; B=lambda *n:['batter-screen_31_%d'%i for i in n]
SRC=['batter-screen','field3d','champ-ads','turf-colours']
LATE={'ground':F(1,2),'night-board':F(5,6,7,8,9,10,11)+B(0),'flat':F(*range(16,26)),'turf-pics':B(*range(9,31))}
LEAVE=F(3)+B(*range(38,45))+['chad_sticker','chad_lambright']
ENTRY=re.compile(r'(?:window\.)?__MEDIA\["([\w-]+)"\]\s*=\s*([\x22\x27])(data:[^\x22\x27]*)\2;?')
def run(write=True):
    """makes the parts; returns the ones that were not up to date"""
    out={}; where={k:p for p,ks in LATE.items() for k in ks}; seen=set()
    for s in SRC:
        t=open(os.path.join(ROOT,'media',s+'.js'),encoding='utf-8').read(); es=ENTRY.findall(t)
        if len(es)!=t.count('__MEDIA["'): raise SystemExit('media/'+s+'.js: an entry was not understood')
        for k,_,v in es:
            seen.add(k)
            if k not in LEAVE: out.setdefault(where.get(k,'turf-pics' if s=='turf-colours' else s),[]).append((k,v))
    miss=[k for k in list(where)+LEAVE if k not in seen]
    if miss: raise SystemExit('media_parts.py: no picture '+', '.join(miss))
    bad=[]
    for p,L in out.items():
        rel='media/parts/'+p+'.js'; q=os.path.join(ROOT,rel)
        t='/* made by tools/media_parts.py: edit the files in media/, not this one */\nwindow.__MEDIA=window.__MEDIA||{};\n'+'\n'.join('__MEDIA["'+k+'"]="'+v+'";' for k,v in L)+'\n'
        if not os.path.exists(q) or open(q,encoding='utf-8').read()!=t:
            bad.append(rel)
            if write: os.makedirs(os.path.dirname(q),exist_ok=True); open(q,'w',encoding='utf-8').write(t)
    return bad
if __name__=='__main__': print('parts made:',', '.join(run()) or 'none changed')
