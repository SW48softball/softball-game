"""moneyball in the pitcher's hand (DW 2026-12-24): bakes a small sheet of gold balls that js/batter-screen.js lays over the yellow ball in each pitcher picture.
   python3 gold_hand.py <repo>      reads players/pitchers/<id>.js + the clip tables in js/batter-screen.js, writes media/gold-hand.js
   Rerun after any pitcher sheet changes. W = where the ball is in each frame [x,y,w,h] (frame pixels). A new pitcher needs his own rows."""
import json,re,sys,io,base64,subprocess,numpy as np
from PIL import Image
from scipy import ndimage as nd
W={
'p09_C0121':{11:[8,168,16,16],12:[7,175,18,16],13:[1,167,18,15],14:[1,170,18,15],15:[1,194,18,16],16:[10,189,20,18],17:[37,104,19,18]},
'p32_C1207':{4:[2,119,16,14],5:[4,129,14,16],6:[0,148,17,16],7:[0,166,17,17],8:[33,171,18,16],15:[32,174,19,18],16:[1,170,18,17]},
'p48_C2622':{5:[10,160,20,23],6:[13,171,18,21],7:[12,178,18,17],8:[14,172,20,19],9:[21,146,22,24],10:[18,124,24,24],11:[14,98,22,28],12:[2,105,24,20],13:[0,128,10,16],14:[42,186,28,24],15:[69,233,20,21],16:[103,180,22,23],17:[106,88,24,23]},
'p36_C1396':{16:[1,187,21,17]},
'p39_C1662':{0:[9,150,18,24],1:[9,150,18,24],2:[9,150,18,24],3:[9,150,18,26],4:[9,150,18,26],5:[9,152,18,24],6:[9,152,18,24],7:[9,152,18,24],8:[9,154,18,24],9:[9,154,18,24],12:[40,148,19,19],13:[37,133,20,20],14:[16,142,20,21],15:[4,186,24,23],16:[6,207,20,19],17:[55,124,21,21]},
'p35_C1366':{9:[12,184,14,18],10:[7,214,22,18],16:[33,223,20,18],17:[1,172,21,18]},
'p34_C1323':{0:[12,184,14,18],4:[7,132,20,20],5:[0,176,19,19],6:[4,195,20,20],7:[5,126,20,20],8:[6,129,20,20],9:[6,184,19,18],10:[22,178,20,24],11:[28,110,20,26],14:[26,103,20,20],15:[4,153,20,20],16:[2,197,21,21],17:[6,159,21,20]},
'miron':{0:[32,92,18,18],1:[31,92,19,19],2:[28,96,19,18],3:[21,111,20,20],4:[7,143,24,23],5:[1,171,24,25],6:[0,181,23,18],7:[0,157,16,18],8:[0,130,14,18],9:[0,126,18,19],10:[0,170,20,17],11:[0,181,23,20],12:[17,102,23,30]},
'mooch':{0:[3,172,32,28],1:[6,138,27,24],2:[0,154,28,33],3:[0,178,18,26],4:[13,114,16,32],5:[0,0,0,0],8:[5,146,30,31],10:[43,30,26,21]},
'mooch_back':{2:[3,155,18,20],3:[1,138,23,25],9:[7,172,26,23],10:[0,149,23,21],11:[12,155,27,22],12:[27,143,25,28],13:[33,114,18,18],15:[21,128,30,32],16:[6,175,26,27],17:[0,158,24,23],18:[0,130,22,23],19:[3,108,25,29],20:[7,96,28,31],21:[10,97,19,28],31:[81,0,24,44]},
'mooch_knee':{0:[4,112,26,24],1:[4,112,26,27],2:[6,113,24,23],3:[0,122,30,26],4:[0,141,26,29],14:[7,60,22,20],15:[6,39,22,19],16:[10,33,23,18],17:[10,34,23,18],18:[11,40,25,21],19:[8,56,24,20],20:[7,76,20,26],22:[0,141,25,29],24:[14,150,21,36]},
'mooch_kid':{0:[36,70,24,22],1:[32,92,22,24],2:[12,98,24,20],3:[2,102,24,20],4:[1,97,24,22],5:[0,84,24,20],6:[0,76,22,24],7:[0,76,22,20],8:[0,74,22,24],**{i:[0,72 if i not in(15,) else 62,24,26] for i in range(9,20)},20:[1,74,24,20],34:[8,174,24,25],35:[0,178,26,25],36:[5,140,24,20],39:[4,230,20,24]},
'purcell':{12:[112,100,26,22],13:[124,76,22,25],14:[127,59,22,22],16:[24,186,23,23],17:[0,156,24,24]},
}
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def gold(a,x,y,w,h):
    """a = the frame's RGBA; returns the gold ball for that window and its opacity"""
    H,Wd=a.shape[:2]; x1,y1=min(Wd,x+w),min(H,y+h); x,y=max(0,x),max(0,y); s=a[y:y1,x:x1].astype(float)
    if not s.size: return None
    r,g,b=s[...,0],s[...,1],s[...,2]; mx=s[...,:3].max(-1); mn=s[...,:3].min(-1); sat=(mx-mn)/np.maximum(mx,1); q=g/np.maximum(r,1)
    core=(q>.86)&(sat>.4)&(mx>100)&(s[...,3]>50); L,n=nd.label(core,np.ones((3,3)))
    if not n or nd.sum(core,L,range(1,n+1)).max()<5: core=(q>.86)&(sat>.3)&(mx>60)&(s[...,3]>50); L,n=nd.label(core,np.ones((3,3)))   # only a dim sliver shows
    if not n: return None
    sz=nd.sum(core,L,range(1,n+1)); keep=np.isin(L,[k+1 for k in range(n) if sz[k]>=max(4,sz.max()*.12)])
    if not keep.any(): return None
    near=np.clip(1.6-nd.distance_transform_edt(~nd.binary_fill_holes(keep))*.55,0,1)
    m=ss(q,.80,.90)*ss(sat,.22,.38)*ss(mx,50,90)
    m=np.maximum(m,nd.binary_fill_holes(keep)*ss(sat,.12,.3)*ss(q,.76,.86))*near          # printing and stitches inside the ball stay as they are
    lum=.3*r+.59*g+.11*b; t=lum[keep]; hi=np.percentile(t,92); lo=np.percentile(t,8); hi=max(hi,lo+25)
    k=np.clip((lum-lo*.85)/(hi-lo*.85),0,1.1); k=np.clip(k,0,1); k=.06+.62*k**1.5; sp=k**6      # stays a deep gold: a pale top would read as the yellow ball
    G=np.stack([150+105*k,98+122*k+30*sp,12+40*k+110*sp],-1); dark=ss(lum,20,75)[...,None]; G=np.clip(G*(.35+.65*dark),0,255)
    return x,y,np.dstack([G,m*s[...,3]]).round().astype(np.uint8)
def load(repo):
    js="const fs=require('fs');global.window={};for(const l of fs.readFileSync('js/batter-screen.js','utf8').split('\\n'))if(/^window\\.__RP=|^try\\{ if\\(window\\.__RP|^try\\{ const DROP/.test(l))try{(0,eval)(l)}catch(e){};const o={};for(const n in window.__RP)for(const c of window.__RP[n])o[c.id]={fr:c.fr,ri:c.ri};console.log(JSON.stringify(o))"
    return json.loads(subprocess.check_output(['node','-e',js],cwd=repo))
def sheet(repo,id):
    t=open(f'{repo}/players/pitchers/{id}.js').read(); return np.array(Image.open(io.BytesIO(base64.b64decode(re.search(r'base64,([A-Za-z0-9+/=]+)',t)[1]))).convert('RGBA'))
def main(repo):
    rp=load(repo); miss=[i for i in rp if i not in W]
    if miss: print('NO BALL WINDOWS FOR',miss)
    P=[]
    for id,F in W.items():
        im=sheet(repo,id)
        for i,(x,y,w,h) in F.items():
            if not w: continue
            fx,fy,fw,fh=rp[id]['fr'][i][:4]; o=gold(im[fy:fy+fh,fx:fx+fw],x,y,w,h)
            if o is None: print('no ball found',id,i); continue
            P.append((id,i,*o))
    # pack in rows, 2 px apart
    AW=512; X=Y=rh=0; M={}; A=np.zeros((900,AW,4),np.uint8)
    for id,i,x,y,g in sorted(P,key=lambda p:-p[4].shape[0]):
        h,w=g.shape[:2]
        if X+w+2>AW: X=0; Y+=rh+2; rh=0
        A[Y:Y+h,X:X+w]=g; M.setdefault(id,{})[i]=[X,Y,w,h,x,y]; X+=w+2; rh=max(rh,h)
    A=A[:Y+rh]; b=io.BytesIO(); Image.fromarray(A).save(b,'WEBP',quality=92,method=6)
    open(f'{repo}/media/gold-hand.js','w').write('/* made by tools/gold_hand.py: the gold moneyball in each pitcher\'s hand. at[clip][frame]=[sheet x,y,w,h, x,y in the frame] */\nwindow.__GOLDHAND={at:'+json.dumps(M,separators=(',',':'))+',src:"data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'"};\n')
    print(len(P),'balls',A.shape,len(b.getvalue()),'bytes'); return rp,M,A
if __name__=='__main__': main(sys.argv[1])
