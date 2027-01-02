/* better look 2026-12-24 (DW: "make all our graphics look better without slowing down the game").
   Everything here is worked out once while the park loads, or is a few multiplies inside shaders the park already runs:
   - color: a soft contrast curve, cool shadows and warm lights, for the 3D park, the flag and the 3D fielders
   - light: the flat all-around light becomes sky light from above, so walls, seats and hills have shape
   - shade: the batter screen's park picture gets real corner shading (under the wall, stands, mound), painted into the picture once
   - fence: a soft shadow on the warning track at the foot of the outfield wall, in every view
   - players: a hitter's cut-out edges are cleaned once, as each picture goes to the graphics card (edgeClean in js/gl2d.js)
   2026-12-28 (DW: more): stronger contrast, corner shading, fence shadow and grain; sharp photo trees and palms (TREES, palmTex2 in js/field3d.js).
   2027-01-02 (DW: "if it doesn't slow anything down ship these upgrades"): the hitters' edges are cleaned on phones and iPads too, while the game loads.
   Test: ?edge=0 leaves the hitters' edges as they were. ?look=0 turns it all off. Extra Light never uses it. */
(function(){
  let on=!window.__XLITE, force=false, edge=true; try{ const q=new URL(location.href).searchParams.get('look'); if(q!=null) { on=q!=='0'; force=q==='1'; } edge=new URL(location.href).searchParams.get('edge')!=='0'; }catch(e){}
  const L=window.__LOOK={on, edge, ao:0.80}; if(!on || !window.THREE) return; const T=window.THREE;

  /* color: three.js runs this for every park material that does not opt out. sqrt/square stand in for the exact sRGB curve. */
  const C=T.ShaderChunk, was='vec3 CustomToneMapping( vec3 color ) { return color; }';
  if(C.tonemapping_pars_fragment.indexOf(was)<0){ console.error('better-look: three.js changed'); L.on=false; return; }
  C.tonemapping_pars_fragment=C.tonemapping_pars_fragment.replace(was,`vec3 CustomToneMapping( vec3 color ) {
    vec3 x=color*toneMappingExposure; x=mix(x,1.0-0.28*exp(-(x-0.72)/0.28),step(0.72,x)); vec3 c=sqrt(clamp(x,0.0,1.0)); float l=dot(c,vec3(0.3,0.59,0.11));
    float l2=mix(l,l*l*(3.0-2.0*l),0.49*smoothstep(0.03,0.30,l)); c=mix(c+(l2-l),c*(l2/max(l,0.001)),0.45);
    c*=mix(vec3(0.95,0.99,1.06),vec3(1.012,1.004,0.975),smoothstep(0.10,0.65,l));
    c=clamp(c,0.0,1.0); return c*c; }`);
  L.renderer=r=>{ r.toneMapping=T.CustomToneMapping; r.toneMappingExposure=1.04;
    /* no graphics card in use: the one-time corner shading would add seconds to the load, so it is left out there */
    try{ const gl=r.getContext(), x=gl.getExtension('WEBGL_debug_renderer_info'); if(!force && x && /swiftshader|llvmpipe|basic render|software|warp/i.test(gl.getParameter(x.UNMASKED_RENDERER_WEBGL))) L.noAO=true; }catch(e){} };

  /* after the park is built, before its shaders are made */
  L.build=()=>{ const X=window.__F3X; if(!X) return; const S=X.scene, amb=[]; S.traverse(o=>{ if(o.isAmbientLight) amb.push(o); });
    for(const a of amb){ const h=new T.HemisphereLight(X.PARK.day?0xf4f8ff:0xf2f5ff,X.PARK.day?0x7c7f70:0x5d6068,a.intensity*1.04); a.parent.add(h); a.parent.remove(a); }
    try{ fenceShade(X); }catch(e){ console.error('fenceShade',e); } };
  function fenceShade(X){ if(X.PARK.photo) return; const pos=[], col=[], idx=[], N=96, WD=[0,1.2,3.4,8], AL=[0.72,0.48,0.19,0];
    for(let i=0;i<=N;i++){ const a=-45+90*i/N, t=a*Math.PI/180, r=X.fenceR(a); for(let k=0;k<4;k++){ const p=X.W((r-WD[k])*Math.sin(t),(r-WD[k])*Math.cos(t),0.12); pos.push(p.x,p.y,p.z); col.push(0,0,0,AL[k]); }
      if(i<N) for(let k=0;k<3;k++){ const b=i*4+k; idx.push(b,b+4,b+1, b+1,b+4,b+5); } }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('color',new T.Float32BufferAttribute(col,4)); g.setIndex(idx);
    const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})); m.renderOrder=3; m.name='fenceShade'; S_add(X,m); }
  function S_add(X,m){ X.scene.add(m); L.fence=m; }

  /* shade: called by renderStill right after the park picture is drawn, before it is copied out */
  let K=null;
  function kit(){ if(K) return K; const quad=new T.Mesh(new T.PlaneGeometry(2,2)), cam=new T.OrthographicCamera(-1,1,1,-1,0,1), sc=new T.Scene(); quad.frustumCulled=false; sc.add(quad);
    const V='varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
    const lin='uniform sampler2D tD; uniform vec2 nf; float vz(vec2 u){ float d=texture2D(tD,u).x*2.0-1.0; return 2.0*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x)); }';
    const ao=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{tD:{value:null},nf:{value:new T.Vector2()},tn:{value:new T.Vector2()},px:{value:new T.Vector2()}},vertexShader:V,fragmentShader:`precision highp float; varying vec2 vUv; uniform vec2 tn,px; ${lin}
      vec3 P(vec2 u){ float z=vz(u); return vec3((u*2.0-1.0)*tn*z,-z); }
      float ring(vec3 p,vec3 n,float R,float rot){ float s=0.0; vec2 k=R/(tn*2.0*-p.z); for(int i=0;i<20;i++){ float a=float(i)*2.39996+rot, q=sqrt((float(i)+0.5)/20.0); vec3 v=P(vUv+vec2(cos(a),sin(a))*q*k)-p; float d=length(v); s+=max(0.0,dot(v,n)/(d+1e-4)-0.12)*(1.0-smoothstep(R*0.6,R*1.5,d)); } return s/20.0; }
      void main(){ vec3 p=P(vUv); if(-p.z>900.0){ gl_FragColor=vec4(1.0); return; }
        vec3 r=P(vUv+vec2(px.x,0.0))-p, l=p-P(vUv-vec2(px.x,0.0)), u=P(vUv+vec2(0.0,px.y))-p, d=p-P(vUv-vec2(0.0,px.y));
        vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d)); float rot=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))*6.2832;
        float o=ring(p,n,7.0,rot)+0.7*ring(p,n,1.6,rot); gl_FragColor=vec4(vec3(clamp(1.0-1.9*o,0.0,1.0)),1.0); }`});
    const mul=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,transparent:true,blending:T.MultiplyBlending,premultipliedAlpha:false,uniforms:{tA:{value:null},tD:{value:null},nf:{value:new T.Vector2()},px:{value:new T.Vector2()},k:{value:1}},vertexShader:V,fragmentShader:`precision highp float; varying vec2 vUv; uniform sampler2D tA; uniform vec2 px; uniform float k; ${lin}
      void main(){ float z=vz(vUv), s=0.0, w=0.0; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 u=vUv+vec2(float(x),float(y))*px; float q=step(abs(vz(u)-z),0.02*z+0.4); s+=texture2D(tA,u).r*q; w+=q; }
        gl_FragColor=vec4(vec3(mix(1.0,s/max(w,1.0),k)),1.0); }`});
    return K={quad,cam,sc,ao,mul,flat:new T.MeshBasicMaterial({side:T.DoubleSide})}; }
  L.still=(renderer,scene,camera)=>{ if(!L.on || window.__phone || L.noAO) return; const hid=[], bg=scene.background, ac=renderer.autoClear; let D=null, A=null;
    try{ const q=kit(), w=renderer.domElement.width, h=renderer.domElement.height;
      D=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)}); A=new T.WebGLRenderTarget(w,h,{depthBuffer:false});
      scene.traverse(o=>{ if(!o.visible || !(o.isMesh||o.isSprite||o.isLine||o.isPoints)) return; const m=[].concat(o.material); if(!o.isMesh || m.some(x=>!x || x.transparent || x.alphaTest>0 || x.depthWrite===false || x.visible===false)){ hid.push([o,o.layers.mask]); o.layers.mask=0; } });
      scene.background=null; scene.overrideMaterial=q.flat; renderer.setRenderTarget(D); renderer.clear(); renderer.render(scene,camera); scene.overrideMaterial=null;
      const tn=Math.tan(camera.fov*Math.PI/360); for(const m of [q.ao,q.mul]){ m.uniforms.tD.value=D.depthTexture; m.uniforms.nf.value.set(camera.near,camera.far); m.uniforms.px.value.set(1/w,1/h); } q.ao.uniforms.tn.value.set(tn*camera.aspect,tn); q.mul.uniforms.tA.value=A.texture; q.mul.uniforms.k.value=L.ao;
      renderer.setRenderTarget(A); q.quad.material=q.ao; renderer.render(q.sc,q.cam); renderer.setRenderTarget(null); renderer.autoClear=false; q.quad.material=q.mul; renderer.render(q.sc,q.cam);
    }catch(e){ console.error('better-look still',e); L.noAO=true; }
    finally{ renderer.setRenderTarget(null); renderer.autoClear=ac; scene.overrideMaterial=null; scene.background=bg; for(const [o,k] of hid) o.layers.mask=k; if(D){ D.depthTexture.dispose(); D.dispose(); } if(A) A.dispose(); } };
})();
