"""16 inch ball in the pitcher's hand (DW 2026-12-28): the pitchers were filmed with a 12 inch ball. This bakes, for every filmed frame, the shape of a 16 inch ball
   in the same grip (fingers that covered the old ball stay in front of it). js/batter-screen.js (bigHand) fills the shapes with the ball in play, white or gold.
   python3 tools/big_hand.py <repo>      uses the ball spots W of tools/gold_hand.py; writes media/big-hand.js. A new pitcher needs his rows in W, then run both tools."""
import sys,re,json,io,os,base64,numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import gold_hand as G
FIX={('mooch_kid',0):[39,89,24,22]}      # better ball spots than in W
K=16/12; Q=2; P=48      # size step, extra sharpness of the baked shapes, padding
def fit(A,V,cx,cy,r):
    """middle of the old ball: a circle of radius r that holds the yellow that shows and never sits where the picture is empty"""
    y,x=np.mgrid[0:V.shape[0],0:V.shape[1]]; vy,vx=np.nonzero(V>.5); best=None; empty=A<50
    if len(vx): mx,my=vx.mean(),vy.mean()
    else: mx,my=cx,cy
    for dy in np.arange(-r,r+.1,.5):
        for dx in np.arange(-r,r+.1,.5):
            d=(x-mx-dx)**2+(y-my-dy)**2<=r*r
            c=3*((V>.5)&~d).sum()+1.6*(d&empty).sum()+.25*np.hypot(dx,dy)*r/4
            if best is None or c<best[0]: best=(c,mx+dx,my+dy)
    return best[1],best[2]
def shape(a,x,y,w,h,r):
    o=G.gold(a,x,y,w,h)
    if o is None: return None
    H,Wd=a.shape[:2]; big=np.zeros((H+2*P,Wd+2*P,4),np.float32); big[P:-P,P:-P]=a; M=np.zeros(big.shape[:2],np.float32); gx,gy,g=o
    M[P+gy:P+gy+g.shape[0],P+gx:P+gx+g.shape[1]]=g[...,3]/255
    # yellow the gold tool leaves alone (deep yellow, blurred rims): it must be covered too
    R0,G0,B0=[big[...,c] for c in (0,1,2)]; mx=big[...,:3].max(-1); sat=(mx-big[...,:3].min(-1))/np.maximum(mx,1); q=G0/np.maximum(R0,1); on=big[...,3]>40
    box=np.zeros(M.shape,bool); box[P+y-3:P+y+h+3,P+x-3:P+x+w+3]=True
    ye=on&box&(((q>.8)&(sat>.3)&(mx>70))|((q>.72)&(sat>.6)&(mx>110))|((q>.62)&(sat>.8)&(mx>150))); LB,n=nd.label(ye,np.ones((3,3))); sz=nd.sum(ye,LB,range(1,n+1)) if n else []
    ye=np.isin(LB,[k+1 for k in range(n) if sz[k]>=8]); ST=M.copy(); M=np.maximum(M,ye.astype(np.float32))
    x0,y0=int(x+w/2+P)-40,int(y+h/2+P)-40; x0,y0=max(0,x0),max(0,y0); A=big[y0:y0+80,x0:x0+80]; M=M[y0:y0+80,x0:x0+80]; ST=ST[y0:y0+80,x0:x0+80]
    cx,cy=fit(A[...,3],M,40,40,r); Y,X=np.mgrid[0:M.shape[0],0:M.shape[1]]; disc=(X-cx)**2+(Y-cy)**2<=(r+.5)**2
    V=nd.binary_closing(np.pad(M>.3,4),np.ones((3,3)),iterations=2)[4:-4,4:-4]; V=nd.binary_fill_holes(V)&disc
    if V.sum()<4: return None
    vy,vx=np.nonzero(V); ux,uy=vx.mean()-cx,vy.mean()-cy; s=min(1,np.hypot(ux,uy)/(.42*r)); n=max(1e-6,np.hypot(ux,uy)); R=r*K
    nx,ny=cx+ux/n*(R-r)*s,cy+uy/n*(R-r)*s                      # it grows away from the hand that covers it
    lum=(A[...,:3]@[.3,.59,.11]); L=np.where(V,lum,0); wt=nd.gaussian_filter(V.astype(float),2.2); L=nd.gaussian_filter(L,2.2)/np.maximum(wt,1e-3); L[wt<.02]=np.median(lum[V])
    hi=np.percentile(lum[V],90); sh=np.clip(L/max(hi,1),.5,1); sh=.74+.26*(sh-.5)/.5
    N=int(np.ceil(R+3))*2; ox,oy=int(round(nx))-N//2,int(round(ny))-N//2
    j,i=np.mgrid[0:N*Q,0:N*Q]; px=ox+(i+.5)/Q-.5; py=oy+(j+.5)/Q-.5
    sx=cx+(px-nx)/K; sy=cy+(py-ny)/K; f=nd.gaussian_filter(V.astype(np.float32),.6)
    full=((np.hypot(sx-cx,sy-cy)<=r+1))
    # rim of the ball is a true circle; only the hand's edge comes from the picture
    ext=V|(~disc&(nd.distance_transform_edt(~V)<=3)); fe=nd.gaussian_filter(ext.astype(np.float32),.6)
    m=np.clip((nd.map_coordinates(fe,[sy,sx],order=1)-.3)/.4,0,1)*np.clip((R-np.hypot(px-nx,py-ny))*Q+.5,0,1)
    old=nd.map_coordinates(np.clip(nd.gaussian_filter(np.maximum(M,nd.binary_dilation(M>.4)&(big[y0:y0+80,x0:x0+80,3]>40)&(np.hypot(X-cx,Y-cy)<=R)),.5)*1.5,0,1),[py,px],order=1,mode='constant')
    ot=nd.map_coordinates(np.clip(nd.gaussian_filter(ST,.5)*1.4,0,1),[py,px],order=1,mode='constant'); io_=np.clip((R-np.hypot(px-nx,py-ny))*Q+.5,0,1)      # past the ball only what was surely the old ball
    m=np.maximum(m,np.maximum(old*io_,ot)); shp=nd.map_coordinates(sh,[sy,sx],order=1,mode='nearest')
    return ox+x0-P,oy+y0-P,N,nx+x0-P,ny+y0-P,R,np.dstack([shp*255]*3+[m*255]).round().astype(np.uint8)
def radius(repo,id,js,fr,im):
    m=re.search(r'\b'+id+r':\[(\d+),(\d+)\]',js); true=int(m[1])/int(m[2])*3.82/2 if m else None; q=[]
    for i,(x,y,w,h) in G.W[id].items():
        fx,fy,fw,fh=fr[i][:4]; o=G.gold(im[fy:fy+fh,fx:fx+fw],x,y,w,h) if w else None
        if o: q.append(np.sqrt((o[2][...,3]>127).sum()/np.pi))
    q=sorted(q); s=float(np.median(q[-max(1,len(q)//3):])); return s if not true else min(max(s,true),true*1.18)
def bake(repo):
    rp=G.load(repo); js=re.search(r'const REAL=\{.*?\};',open(repo+'/js/sandbox-derby-ui.js').read())[0]; out=[]
    for id,F in G.W.items():
        im=G.sheet(repo,id); fr=rp[id]['fr']; r=radius(repo,id,js,fr,im)
        for i,(x,y,w,h) in F.items():
            if not w: continue
            x,y,w,h=FIX.get((id,i),(x,y,w,h))
            fx,fy,fw,fh=fr[i][:4]; o=shape(im[fy:fy+fh,fx:fx+fw],x,y,w,h,r)
            if o is None: print('no ball shape',id,i); continue
            out.append((id,i,o,im[fy:fy+fh,fx:fx+fw]))
    return out
def main(repo):
    B=bake(repo); AW=1024; X=Y=rh=0; M={}; A=np.zeros((4096,AW,4),np.uint8)
    for id,i,(x,y,N,nx,ny,R,g),_ in sorted(B,key=lambda b:-b[2][6].shape[0]):
        h=g.shape[0]
        if X+h+2>AW: X=0; Y+=rh+2; rh=0
        A[Y:Y+h,X:X+h]=g; M.setdefault(id,{})[i]=[X,Y,h,x,y,N,round(nx-x,1),round(ny-y,1),round(R,1)]; X+=h+2; rh=max(rh,h)
    A=A[:Y+rh]; b=io.BytesIO(); Image.fromarray(A).save(b,'WEBP',quality=80,method=6)
    open(repo+'/media/big-hand.js','w').write('/* made by tools/big_hand.py: the shape of a 16 inch ball in each pitcher\'s hand. at[clip][frame]=[sheet x,y,size, x,y in the frame, size there, ball middle x,y, ball radius] */\nwindow.__BIGHAND={at:'+json.dumps(M,separators=(',',':'))+',src:"data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'"};\n')
    print(len(B),'balls',A.shape,len(b.getvalue()),'bytes')
if __name__=='__main__': main(sys.argv[1])
