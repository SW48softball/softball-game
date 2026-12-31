#!/usr/bin/env python3
"""card_page.py (cardpage 2026-12-26): makes card.html, the small page the lobby opens for a player card.
Before this the lobby loaded the WHOLE game (about 28 MB, then its warm-up) behind the card. card.html is index.html with only the
scripts the card needs: same hitters, stats, ratings and looks, no field, no pictures of swings, nothing running in the background.
tools/ship.py runs this every time, so card.html is never edited by hand (edit index.html, js/ or this file)."""
import os, re, json, base64, hashlib
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEEP=['js/hitter-names.js','js/batter-screen.js','js/bats-throws.js','js/record-bats.js','js/bat-colors.js','js/sandbox-derby-ui.js']   # the card's own code and data
DROP=['__med(','bootlog 2026','homeapp 2026','homeicon 2026','derbyonly 2026','DW 2026-12-02: loading bar','no bare page while loading','home screen comes first',
      'BALL_SPIN=new Image','__BALL_HC){ window.BALL_TEX_URL','phtop 2026']   # inline scripts that only the game itself needs
HEAD=r"""<script>/* cardpage 2026-12-26: made by tools/card_page.py, do not edit */
window.__cardPage=true; window.__MEDIA=__PICS__;
window.requestAnimationFrame=function(){ return 0; }; window.setInterval=function(){ return 0; }; window.fetch=function(){ return new Promise(function(){}); };   /* the card is a still page: nothing keeps running behind it */
try{ Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true}); }catch(e){}
/* files the game would fetch at start (swings, pitchers, parks): only a hitter's own photo file is loaded here */
(function(){ var P=Node.prototype, a=P.appendChild; P.appendChild=function(n){ if(n&&n.tagName==='SCRIPT'&&n.src&&n.src.indexOf('/players/photos/')<0) return n; return a.call(this,n); };
 var I=HTMLImageElement.prototype, d=Object.getOwnPropertyDescriptor(I,'src'); Object.defineProperty(I,'src',{configurable:true,enumerable:true,get:d.get,set:function(v){ if(v) d.set.call(this,v); }}); })();
/* the game's start-up settings stay in memory; only what the card itself can change is saved */
(function(){ var P=Storage.prototype, g=P.getItem, s=P.setItem, r=P.removeItem, M={sbGameType:'game',sbPsb:null}, OK=/^(sbPhotos|sbGloves|sbBat)/;
 P.getItem=function(k){ k=String(k); return k in M?M[k]:g.call(this,k); };
 P.setItem=function(k,v){ k=String(k); if(OK.test(k)) s.call(this,k,v); else M[k]=String(v); };
 P.removeItem=function(k){ k=String(k); if(OK.test(k)) r.call(this,k); else M[k]=null; }; })();
</script>
<style>html,body{background:#0b1320!important}body>*:not(#pcardWrap){display:none!important}</style>
<style>/* phonecard 2026-12-29 (spoono, iPhone): on a phone the stats ran off the side. There each stat is a line and each season a column (.phT, made at the end of this page); the lobby's own Close is the only one */
.phT{display:none}
@media (max-width:830px){.pcard table:not(.phT){display:none}.pcard .phT{display:table}.pcard .phT th{white-space:normal;vertical-align:bottom}.pcard .phT td{font-size:15px;padding:5px 6px}}
@media (max-width:640px){.pcard-wrap{padding:8px}.pcard{padding:14px}.pcard .photo{height:260px}.pcard .photo img{object-position:50% 0}}
@media (hover:none){.pcard .x{display:none}}
</style>
"""
TAIL=r"""<script>/* cardpage 2026-12-26 */
playerSprite=function(b){ var wo=womanPic(b); if(wo) return wo; var im=document.createElement('img'); im.src=b.lefty?__MEDIA.cardL:__MEDIA.cardR; im.alt=''; im.style.objectFit='contain'; im.style.objectPosition='50% 100%'; return im; };   /* a hitter with no photo: the game's generic batter */
(function(){ var got=window.__photoGot; window.__photoGot=function(name){ got.apply(this,arguments); if(PC_NAME===name && !document.getElementById('pcardWrap').hidden) openPlayer(name); }; })();   /* his photo file just arrived: show it */
/* phonecard 2026-12-29: the same numbers turned on their side for phones; the CSS above picks which one shows */
(function(){ var C=document.getElementById('pcard'), touch=matchMedia('(hover:none)').matches; function E(t,x){ var e=document.createElement(t); e.textContent=x; return e; }
 new MutationObserver(function(){ if(C.querySelector('.phT')) return;
  C.querySelectorAll('table').forEach(function(t){ var R=[].map.call(t.rows,function(r){ return [].map.call(r.cells,function(c){ return c.textContent; }); }), h=R.shift(); R=R.filter(function(r){ return r[0]!=='This game'; }); if(!R.length) return;
   var n=document.createElement('table'); n.className='phT'; { var tr=n.insertRow(); tr.appendChild(E('th','')); R.forEach(function(r){ tr.appendChild(E('th',r[0].replace(/^Real /,'').replace('2023-2026 ','2023-26 '))); }); }
   h.slice(1).forEach(function(k,i){ var tr=n.insertRow(); tr.appendChild(E('td',k)); R.forEach(function(r){ tr.appendChild(E('td',r[i+1])); }); }); t.after(n); });
  /* the arrows go through his own team (the lobby hands the list over); they only knew the first team's ten hitters and said "0 of 10" for everyone else */
  var V=C.querySelector('.pcnav'), L=window.__cardList||[], i=L.indexOf(PC_NAME); if(!V) return; if(i<0||L.length<2){ V.style.display='none'; return; }
  V.querySelector('span').textContent=(i+1)+' of '+L.length+(touch?'':' \u00b7 use \u2190 \u2192 keys');
 }).observe(C,{childList:true}); })();
stepPlayer=function(d){ var L=window.__cardList||[], i=L.indexOf(PC_NAME); if(i>=0) openPlayer(L[(i+d+L.length)%L.length]); };
window.__cardReady=true;
</script>
"""
def pics(write):
    """the photos and team logos built into media/batter-screen.js, as small files of their own (players/card/)"""
    js=open(os.path.join(ROOT,'js/batter-screen.js'),encoding='utf-8').read(); med=open(os.path.join(ROOT,'media/batter-screen.js'),encoding='utf-8').read()
    out={}; bad=[]
    keys=re.findall(r'__MEDIA\["([^"]+)"\]',(re.search(r'const TEAM_LOGO_SRC=\{(.*?)\}',js) or [''])[0])   # team logos
    keys+=[k for blk in re.findall(r'(?:const PHOTOS_BUILTIN=|Object\.assign\(PHOTOS_BUILTIN,\s*)\{(.*?)\}',js) for k in re.findall(r'__MEDIA\["([^"]+)"\]',blk)]
    if len(keys)<5: raise SystemExit('card_page.py: PHOTOS_BUILTIN not found in js/batter-screen.js')
    for k in keys:
        m=re.search(r'"'+re.escape(k)+r'"\]\s*=\s*"data:image/(\w+);base64,([^"]+)"',med)
        if not m: raise SystemExit('card_page.py: no picture '+k)
        d=base64.b64decode(m.group(2)); f='players/card/'+k+'.'+m.group(1); p=os.path.join(ROOT,f)
        if not os.path.exists(p) or open(p,'rb').read()!=d:
            bad.append(f)
            if write: os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(d)
        out[k]=f+'?h='+hashlib.sha1(d).hexdigest()[:10]
    for k,f in [('cardL','players/card/generic_left.webp'),('cardR','players/card/generic_right.webp')]:
        out[k]=f+'?h='+hashlib.sha1(open(os.path.join(ROOT,f),'rb').read()).hexdigest()[:10]
    return out,bad
def build(idx,P):
    seen=set()
    def one(m):
        attrs,body=m.group(1),m.group(2); s=re.search(r'src="([^"?]+)',attrs)
        if s:
            if s.group(1) in KEEP: seen.add(s.group(1)); return m.group(0)
            return ''
        if any(d in body for d in DROP) and 'window.__AV=function' not in body: return ''
        return m.group(0)
    h=re.sub(r"\['media/parts/batter-screen\.js','media/parts/field3d\.js'\]\.forEach\(function\(p\)\{ window\.__pre\(.*?\}\);",'',idx)
    h=re.sub(r'<script\b([^>]*)>(.*?)</script>',one,h,flags=re.S)
    miss=[k for k in KEEP if k not in seen]
    if miss: raise SystemExit('card_page.py: not in index.html any more: '+', '.join(miss))
    h=re.sub(r'<title>.*?</title>','<title>Player card</title><meta name="robots" content="noindex">',h,count=1,flags=re.S)
    i=h.index('>',h.index('<meta charset'))+1
    return h[:i]+HEAD.replace('__PICS__',json.dumps(P,separators=(',',':')))+h[i:].rstrip('\n')+'\n'+TAIL
def run(idx,write=True):
    """returns the list of files that were stale"""
    P,bad=pics(write); want=build(idx,P); p=os.path.join(ROOT,'card.html')
    if not os.path.exists(p) or open(p,encoding='utf-8').read()!=want:
        bad.append('card.html')
        if write: open(p,'w',encoding='utf-8').write(want)
    return bad
if __name__=='__main__': print('made:',', '.join(run(open(os.path.join(ROOT,'index.html'),encoding='utf-8').read())) or 'nothing changed')
