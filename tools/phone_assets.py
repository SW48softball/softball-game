#!/usr/bin/env python3
"""phone_assets.py: make the smaller picture files that phones and iPads load instead of the full ones (phone version).
  python3 tools/phone_assets.py         rebuild phone/ copies whose source changed (run before tools/ship.py)
  python3 tools/phone_assets.py --all   rebuild every copy
Computers never load anything in phone/. The game only picks a phone/ file when PHONE_LITE is on AND the file is listed in
window.__ASSET_H (ship.py hashes phone/ too), so a missing copy just falls back to the full file.
- players/rw_<k>.js (swing sheets) and rw_<k>_bat.js (bat masks): 35% size (RWK). The sheet file also sets
  window.__RWS[k]=0.5, so the game marks the picture __s=0.5 (frame boxes stay the same, as liteImg did on phones before).
- parks/<id>.js: 3D park textures (field, fieldHi, grassT, dirtT, trees, smoky, skyband: longest side 2048; sky: 4096).
  'photo', 'dw', 'sign', 'json', 'fonts' are left as they are (their pixel positions are used by the code).
- media/<name>.js -> phone/media/<name>.js: a whole copy that is loaded INSTEAD of the full file (2026-12-25): the big keys in MEDIA are
  shrunk, keys in DROP are left out (a doubled picture, photos that also load on demand from players/photos/), and the flat fielder
  pictures in FLAT go to phone/media/field3d-flat.js, loaded only when the 3D players can't be."""
import sys, os, re, io, glob, base64, hashlib, json
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALL='--all' in sys.argv
STAMP=os.path.join(ROOT,'phone','.sources.json')
try: SRC=json.load(open(STAMP))
except Exception: SRC={}
def sha(p): return hashlib.sha1(open(p,'rb').read()).hexdigest()[:12]
DATA=re.compile(r'"data:image/(png|webp|jpeg|jpg);base64,([A-Za-z0-9+/=]+)"')
def shrink(b64, scale=None, maxside=None, q=88):
    im=Image.open(io.BytesIO(base64.b64decode(b64))); im.load(); w,h=im.size
    if scale: nw,nh=max(1,round(w*scale)),max(1,round(h*scale))
    else:
        k=maxside/max(w,h)
        if k>=1: return None
        nw,nh=max(1,round(w*k)),max(1,round(h*k))
    if im.mode not in ('RGB','RGBA'): im=im.convert('RGBA' if 'A' in im.getbands() or im.mode=='P' else 'RGB')
    im=im.resize((nw,nh),Image.LANCZOS); o=io.BytesIO()
    im.save(o,'WEBP',quality=q,method=4,exact=True) if im.mode=='RGBA' else im.save(o,'WEBP',quality=q,method=4)
    return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode(), (w,h,nw,nh)
def out(rel,s):
    p=os.path.join(ROOT,'phone',rel); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w',encoding='utf-8').write(s)
def todo(rel):
    p=os.path.join(ROOT,rel); h=sha(p)
    if not ALL and SRC.get(rel)==h and os.path.exists(os.path.join(ROOT,'phone',rel)): return None
    return h
done=[]
RWK=0.35   # DW 2026-12-14: 'dummy down the swings' on phones/iPads (was 0.5)
# 1) swing sheets + bat masks
for p in sorted(glob.glob(os.path.join(ROOT,'players','rw_*.js'))):
    rel='players/'+os.path.basename(p); h=todo(rel)
    if not h: continue
    s=open(p,encoding='utf-8').read(); bat=rel.endswith('_bat.js')
    m=re.search(r'window\.__RW(?:SRC|BAT)\["([^"]+)"\]',s); key=m.group(1) if m else None
    def rep(mm):
        r=shrink(mm.group(2),scale=RWK,q=90); return '"'+r[0]+'"'
    t=DATA.sub(rep,s)
    if not bat and key: t+=';(window.__RWS=window.__RWS||{})["'+key+'"]='+str(RWK)+';'
    out(rel,t); SRC[rel]=h; done.append(rel); json.dump(SRC,open(STAMP,'w'),indent=0,sort_keys=True)
# 2) parks
KEYMAX={'field':2048,'fieldHi':2048,'grassT':2048,'dirtT':2048,'trees':2048,'smoky':2048,'skyband':2048,'sky':4096}
for p in sorted(glob.glob(os.path.join(ROOT,'parks','*.js'))):
    rel='parks/'+os.path.basename(p); h=todo(rel)
    if not h: continue
    s=open(p,encoding='utf-8').read(); n=[0]
    def rep(mm):
        k=mm.group(1)
        if k not in KEYMAX: return mm.group(0)
        r=shrink(mm.group(3),maxside=KEYMAX[k])
        if not r: return mm.group(0)
        n[0]+=1; return '"'+k+'": "'+r[0]+'"'
    t=re.sub(r'"(\w+)":\s*"data:image/(png|webp|jpeg|jpg);base64,([A-Za-z0-9+/=]+)"',rep,s)
    SRC[rel]=h
    if n[0]: out(rel,t); done.append(rel)
    else:
        q=os.path.join(ROOT,'phone',rel)
        if os.path.exists(q): os.remove(q)
# 3) media copies: key -> longest side
MEDIA={'media/field3d.js':{'field3d_33_1':2048,'field3d_33_2':2048},'media/batter-screen.js':{}}
FLAT=['field3d_33_%d'%i for i in range(16,26)]
DROP=['field3d_33_3']+['batter-screen_31_%d'%i for i in range(38,45)]   # 33_3 is the same picture as 33_0
ENTRY=re.compile(r'(?:window\.)?__MEDIA\["([\w-]+)"\]\s*=\s*([\x22\x27])(data:[^\x22\x27]*)\2;?')
for rel,keys in MEDIA.items():
    h=todo(rel)
    if not h: continue
    s=open(os.path.join(ROOT,rel),encoding='utf-8').read(); lines=[]; flat=[]
    es=ENTRY.findall(s)
    if len(es)!=s.count('__MEDIA["'): raise SystemExit(rel+': an entry was not understood')
    for k,_,v in es:
        if k in DROP: continue
        if k in keys:
            r=shrink(v.split(',',1)[1],maxside=keys[k]); v=r[0] if r else v
        (flat if k in FLAT else lines).append('__MEDIA["'+k+'"]="'+v+'";')
    head='/* phone copy made by tools/phone_assets.py from '+rel+' */\nwindow.__MEDIA=window.__MEDIA||{};\n'
    if flat: f=rel.replace('.js','-flat.js'); out(f,head+'\n'.join(flat)+'\n'); lines.append('window.__FLAT_FILE="phone/'+f+'";')
    out(rel,head+'\n'.join(lines)+'\n'); SRC[rel]=h; done.append(rel)
os.makedirs(os.path.dirname(STAMP),exist_ok=True); json.dump(SRC,open(STAMP,'w'),indent=0,sort_keys=True)
print('phone copies made:',len(done)); [print(' ',d) for d in done[:200]]
