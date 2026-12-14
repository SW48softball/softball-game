#!/usr/bin/env node
/* split_build.js (cleanup stage 2+3, 2026-12-14): turns the one-file game (index.html with 141 inline scripts and 104
   embedded pictures/sounds) into index.html + js/ + lib/ + media/.  ONE-TIME tool, kept for the record.
   Rules that keep behaviour identical:
   - every inline script keeps its place in the page; scripts next to each other (only whitespace between) that go to the
     same file are joined in their original order, each wrapped in try{}catch so one failing patch never stops the next;
   - scripts with top-level const/let/function/var are not wrapped and sit alone in their file (they make globals);
   - every big data: literal (>=2000 chars) becomes __MEDIA["key"], set by a media/*.js file loaded just before the code;
   - three.js and GLTFLoader go to lib/ unchanged.
   Usage: node tools/split_build.js in.html outDir   (needs npm acorn + acorn-walk) */
const fs=require('fs'), path=require('path'), acorn=require('acorn'), walk=require('acorn-walk');
const [IN,OUT]=process.argv.slice(2); const html=fs.readFileSync(IN,'utf8');
const PLAN=[[0,29,'inline'],[30,30,'js/gl2d.js'],[31,31,'js/batter-screen.js'],[32,32,'inline'],[33,33,'THREE+js/field3d.js'],[34,34,'inline'],
 [35,35,'lib/GLTFLoader.js'],[36,39,'js/record-autodef.js'],[40,47,'js/menus-builder-tips.js'],[48,49,'js/home-screen.js'],
 [50,53,'js/home-extras.js'],[54,57,'js/lineups.js'],[58,58,'inline'],[59,59,'js/bats-throws.js'],[60,64,'js/record-bats.js'],
 [65,65,'js/bat-colors.js'],[66,106,'js/sandbox-derby-ui.js'],[107,108,'js/salary-cap.js'],[109,111,'js/announcer-volume.js'],
 [112,112,'js/keypad2.js'],[113,113,'js/exit-button.js'],[114,114,'js/gpu-popup.js'],[115,139,'js/derby-tools.js'],[140,140,'js/fitbar.js']];
const where=i=>{ for(const [a,b,f] of PLAN) if(i>=a&&i<=b) return f; throw new Error('no plan for script '+i); };
const re=/<script([^>]*)>([\s\S]*?)<\/script>/g; let m; const S=[];
while((m=re.exec(html))){ S.push({i:S.length, tagStart:m.index, tagEnd:m.index+m[0].length, open:m[0].slice(0,m[0].indexOf('>')+1), attrs:m[1], body:m[2]}); }
if(S.length!==141) throw new Error('expected 141 scripts, found '+S.length+' (this tool is for the v518 page)');
const files={}, media={}, out=[]; let pos=0, last=null;
const tag=src=>'<script src="'+src+'"></script>';
function extract(s,grp){ const ast=acorn.parse(s.body,{ecmaVersion:'latest',sourceType:'script'}); const lits=[];
  walk.full(ast,n=>{ if(n.type==='Literal'&&typeof n.value==='string'&&n.value.length>=2000&&/^data:/.test(n.value)) lits.push(n); });
  lits.sort((a,b)=>a.start-b.start); let code='', at=0; const med=[];
  lits.forEach((n,k)=>{ const key=grp+'_'+s.i+'_'+k; med.push([key,s.body.slice(n.start,n.end)]); code+=s.body.slice(at,n.start)+'__MEDIA['+JSON.stringify(key)+']'; at=n.end; });
  code+=s.body.slice(at); return {code, med, top:ast.body.some(st=>/Declaration$/.test(st.type))}; }
function addMedia(mf,med){ (media[mf]=media[mf]||[]).push(...med); }
for(const s of S){
  const f=where(s.i), gap=html.slice(pos,s.tagStart); pos=s.tagEnd; out.push(gap);
  if(/\bsrc=/.test(s.attrs)){ out.push(html.slice(s.tagStart,s.tagEnd)); last=null; continue; }
  const base=f==='inline'?'boot':path.basename(f.replace('THREE+',''),'.js'); const {code,med,top}=extract(s,base);
  const mf='media/'+base+'.js'; if(med.length){ addMedia(mf,med); out.push(tag(mf)); }
  if(f==='inline'){ out.push(s.open+code+'</script>'); last=null; continue; }
  if(f.startsWith('THREE+')){ const END='t.sRGBEncoding=Bt}));', k=code.indexOf(END); if(k<0) throw new Error('three.js end not found');
    files['lib/three.min.js']=code.slice(0,k+END.length)+'\n';
    files['js/field3d.js']='/* field3d: the 3D park (window.mountField3D). Was inline script 33 of the v518 page. */\n'+code.slice(k+END.length).replace(/^\s*;?\s*/,'')+'\n';
    out.push(tag('lib/three.min.js'), tag('js/field3d.js')); last=null; continue; }
  if(f.startsWith('lib/')){ files[f]=code+'\n'; out.push(tag(f)); last=null; continue; }
  const head=((code.match(/^\s*\/\*([\s\S]*?)\*\//)||[,''])[1]).replace(/\s+/g,' ').replace(/\*\//g,'').trim().slice(0,120);
  const part=top ? '/* ==== v518 script '+s.i+' (top-level names, not wrapped) ==== */\n'+code+'\n'
                 : '/* ==== v518 script '+s.i+(head?': '+head:'')+' ==== */\ntry{\n'+code+'\n}catch(e){ console.error('+JSON.stringify('['+f+' #'+s.i+']')+',e); }\n';
  if(last && last.base===f && !top && !last.top && /^\s*$/.test(gap) && !med.length){ files[last.name]+=part; out.pop(); continue; }
  let name=f, n=2; while(files[name]!=null) name=f.replace(/\.js$/,'-'+(n++)+'.js');
  files[name]=part; out.push(tag(name)); last={base:f,name,top};
}
out.push(html.slice(pos));
let page=out.join('');
fs.mkdirSync(OUT,{recursive:true});
for(const [mf,list] of Object.entries(media)) files[mf]='/* '+mf+': pictures and sounds that used to be embedded in index.html (cleanup 2026-12-14) */\nwindow.__MEDIA=window.__MEDIA||{};\n'+list.map(([k,src])=>'__MEDIA['+JSON.stringify(k)+']='+src+';').join('\n')+'\n';
for(const [f,c] of Object.entries(files)){ fs.mkdirSync(path.join(OUT,path.dirname(f)),{recursive:true}); fs.writeFileSync(path.join(OUT,f),c); }
fs.writeFileSync(path.join(OUT,'index.html'),page);
console.log('index.html',(page.length/1e3).toFixed(0)+'K'); for(const f of Object.keys(files).sort()) console.log(f,(files[f].length/1e3).toFixed(0)+'K');
