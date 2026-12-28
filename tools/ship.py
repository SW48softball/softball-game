#!/usr/bin/env python3
"""ship.py: run before EVERY push of a game change (replaces the old 'sed v=NNN' step).
  python3 tools/ship.py 519      bump the game version to v519 everywhere, refresh every ?h= file hash and the
                                 window.__ASSET_H list (players/*.js), so browsers and Cloudflare fetch only files that changed
  python3 tools/ship.py --check  only check: exit 1 if a hash is stale (a file changed without running ship.py)
Version markers: 'v=NNN' in index.html and js/*.js (bootlog, version check, vertag, __AV fallback)."""
import sys, os, re, hashlib, glob, json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(p): return open(os.path.join(ROOT,p),encoding='utf-8').read()
def wr(p,s): open(os.path.join(ROOT,p),'w',encoding='utf-8').write(s)
def h8(p): return hashlib.sha1(open(os.path.join(ROOT,p),'rb').read()).hexdigest()[:10]
idx=rd('index.html')
cur=re.search(r"'v=(\d+)'\.slice\(2\)",idx).group(1)
check='--check' in sys.argv
new=next((a for a in sys.argv[1:] if a.isdigit()),None)
changed=[]
if new and not check:
    for p in ['index.html']+sorted(glob.glob('js/*.js',root_dir=ROOT)):
        s=rd(p); t=s.replace("v="+cur+"'","v="+new+"'")
        if t!=s: wr(p,t); changed.append(p)
    idx=rd('index.html'); print('version',cur,'->',new,'in',', '.join(changed))
# 1) ?h= on every local script tag
stale=[]
def fix(m):
    src=m.group(1); f=src.split('?')[0]
    if not os.path.exists(os.path.join(ROOT,f)): return m.group(0)
    h=h8(f); want='<script src="'+f+'?h='+h+'"></script>'
    if m.group(0)!=want: stale.append(f)
    return want
idx2=re.sub(r'<script src="((?:js|lib|media)/[^"]+)"></script>',fix,idx)
# 2) board photos: players/photos.js -> players/photos/<slug>.js (lazy2), unless only checking
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import photos_split
PIDX=photos_split.run() if not check else {}
if check:
    m=re.search(r'window\.__PHOTO_IDX=(\{.*?\});',idx); PIDX=json.loads(m.group(1)) if m else {}
# 2b) phone/ copies (v630, 12-18): a sheet changed without phone_assets.py left phones on the OLD picture with the NEW frame boxes
#     (Brandon Streets glitched on iPhones). Ship rebuilds them; --check fails while one is stale.
def phone_stale():
    try: S=json.load(open(os.path.join(ROOT,'phone','.sources.json')))
    except Exception: S={}
    out=[]
    for rel in sorted(glob.glob('players/rw_*.js',root_dir=ROOT)+glob.glob('parks/*.js',root_dir=ROOT))+['media/batter-screen.js','media/field3d.js']:
        h=hashlib.sha1(open(os.path.join(ROOT,rel),'rb').read()).hexdigest()[:12]
        if S.get(rel)!=h or not os.path.exists(os.path.join(ROOT,'phone',rel)): out.append('phone/'+rel)
    return out
if not check:
    import subprocess
    if phone_stale(): subprocess.run([sys.executable,os.path.join(ROOT,'tools','phone_assets.py')],check=True)
stale+=phone_stale()
# 2c) lobby (2026-12-26): the hover pictures of the hitters load by content hash there too. Without it browsers kept a 30-day-old file, so new hitters had no picture.
LB=rd('lobby/lobby.js'); LBH=re.sub(r"'\.\./players/stance_thumbs\.js[^']*'",lambda m:"'../players/stance_thumbs.js?h="+h8('players/stance_thumbs.js')+"'",LB)
if LBH!=LB:
    stale.append('lobby/lobby.js (stance_thumbs)')
    if not check: wr('lobby/lobby.js',LBH); print("lobby/lobby.js changed (new hover pictures): raise the Lobby number too")
# 3) players/*.js and players/photos/*.js hashes for the loaders (window.__AV)
H={}
for sub in ['players','players/photos','parks','media','phone/players','phone/parks','phone/media']:
    for p in sorted(glob.glob(os.path.join(ROOT,*sub.split('/'),'*.js'))): H[sub+'/'+os.path.basename(p)]=h8(sub+'/'+os.path.basename(p))
# pure 2026-12-22: files the pages load on demand (Build My Hitter): the renderer and its pictures
H['js/pure-hitter.js']=h8('js/pure-hitter.js')
for p in sorted(glob.glob('players/pure/**/*.*',root_dir=ROOT,recursive=True)): H[p.replace(os.sep,'/')]=h8(p.replace(os.sep,'/'))
blk='<script id="assetHashes">window.__ASSET_H='+json.dumps(H,separators=(',',':'))+';window.__PHOTO_IDX='+json.dumps(PIDX,separators=(',',':'))+';</script>'
idx3=re.sub(r'<script id="assetHashes">.*?</script>',lambda m:blk,idx2,flags=re.S)
if idx3==idx2 and 'id="assetHashes"' not in idx2: raise SystemExit('assetHashes block missing from index.html')
if idx3!=idx2 and not [x for x in stale if not x.startswith(('phone/','lobby/','card'))]: stale.append('players/*.js list')
# 4) card.html (cardpage 2026-12-26): the small page behind the lobby's player cards, made from index.html
import card_page
stale+=card_page.run(idx3,write=not check)
# 5) hitter ratings (DW 2026-12-28): every hitter in the lobby needs one next to his name. Only a reminder, never stops a ship
try:
    _o=rd('lobby/options.js'); _i=_o.index('"teams":')+8; _t=json.JSONDecoder().raw_decode(_o[_i:].lstrip())[0]
    _r=json.loads(re.search(r'HR_10 = (\{.*?\});',rd('lobby/bats.js')).group(1)); _no=[n for _,ns in _t for n in ns if n not in _r]
    if _no: print('NO 1 to 10 RATING YET (run node tools/hitter_ratings.cjs, then raise bats.js?v= in lobby/lobby.js):',', '.join(_no))
except Exception as e: print('hitter ratings not checked:',e)
if check:
    if stale: print('STALE (run tools/ship.py):',', '.join(sorted(set(stale)))); sys.exit(1)
    print('hashes OK, version',cur); sys.exit(0)
wr('index.html',idx3); print('hashes refreshed:',', '.join(sorted(set(stale))) or 'none changed')
