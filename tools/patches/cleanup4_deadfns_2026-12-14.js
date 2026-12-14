// v523 cleanup4: remove function declarations nothing refers to (checked across js/*.js, inline scripts, and strings)
const fs=require('fs'),acorn=require(process.env.ACORN||'acorn'),walk=require(process.env.ACORN_WALK||'acorn-walk');
const DEAD={'js/batter-screen.js':['playPlateClinkOld','reportSwing','drawGroundQuad','batterShort','boxMidHalf','lbPlate'],'js/field3d.js':['flagTexture','treeStrip','ribbon']};
for(const [f,names] of Object.entries(DEAD)){ let s=fs.readFileSync(f,'utf8'); const ast=acorn.parse(s,{ecmaVersion:'latest',allowReturnOutsideFunction:true}); const cut=[];
  walk.full(ast,n=>{ if(n.type==='FunctionDeclaration'&&n.id&&names.includes(n.id.name)) cut.push([n.start,n.end,n.id.name]); });
  if(cut.length!==names.length) throw new Error(f+' found '+cut.map(c=>c[2]));
  cut.sort((a,b)=>b[0]-a[0]); for(const [a,b] of cut) s=s.slice(0,a)+s.slice(b);
  fs.writeFileSync(f,s); console.log(f,'removed',cut.map(c=>c[2]).join(', ')); }
