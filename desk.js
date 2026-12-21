// Real WebGL scene, with procedural geometry and textures. No downloaded models.
const host=document.querySelector('.scene');
try {
const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;host.appendChild(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color('#f4f0e7');scene.fog=new T.Fog('#f4f0e7',19,36);const camera=new T.PerspectiveCamera(39,1,.05,80);
scene.add(new T.HemisphereLight(0xfff5df,0x928377,2.1));const key=new T.DirectionalLight(0xffefd6,3.0);key.position.set(-4,8,5);key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:22});key.shadow.normalBias=.025;key.shadow.bias=-.0002;scene.add(key);const fill=new T.DirectionalLight(0xf0f1ff,.65);fill.position.set(5,4,-4);scene.add(fill);
const mat=(color,roughness=.75,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return x}let seed=23;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const grain=tex(1024,512,(c,w,h)=>{c.fillStyle='#946747';c.fillRect(0,0,w,h);for(let i=0;i<1000;i++){let y=rand()*h;c.strokeStyle=rand()>.5?'rgba(68,33,18,.12)':'rgba(240,192,134,.12)';c.lineWidth=.4+rand()*2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.32,y+rand()*15-7,w*.7,y+rand()*15-7,w,y+rand()*7-3);c.stroke()}});
const wood=new T.MeshStandardMaterial({map:grain,roughness:.65}),edge=mat('#63432d'),cream=mat('#f3e9d6'),paperEdge=mat('#dfd3ba'),green=mat('#344a3b',.44,.2),brass=mat('#a98b50',.32,.65),red=mat('#a23f31',.45),black=mat('#282923',.45),coffee=mat('#513324',.28),white=mat('#eee6d4',.35);
function mesh(geo,material,x,y,z,parent=scene){const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}function box(w,h,d,m,x,y,z,parent=scene){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,parent)}function cylinder(rt,rb,h,m,x,y,z,parent=scene,open=false){return mesh(new T.CylinderGeometry(rt,rb,h,40,1,open),m,x,y,z,parent)}function torus(r,t,m,x,y,z,parent=scene){return mesh(new T.TorusGeometry(r,t,12,44),m,x,y,z,parent)}function rod(a,b,r,m,parent=scene){const v=new T.Vector3().subVectors(b,a),o=cylinder(r,r,v.length(),m,0,0,0,parent);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}function group(x,y,z,rot=0){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;scene.add(g);return g}const v=(x,y,z)=>new T.Vector3(x,y,z);
const floor=mesh(new T.PlaneGeometry(200,200),mat('#eee8db'),0,-.04,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;box(6.35,.19,3.85,[edge,edge,wood,edge,edge,edge],0,2.02,0);for(const x of [-2.82,2.82])for(const z of [-1.58,1.58])box(.23,1.91,.23,edge,x,.96,z);box(5.86,.23,.12,edge,0,1.79,-1.65);
const px=.28,pz=.32,ty=2.115,py=ty+.072;const pw=1.63,ph=2.25;
const pageCanvas=document.createElement('canvas');pageCanvas.width=1024;pageCanvas.height=Math.round(1024*ph/pw);const liveCanvas=document.createElement('canvas');const manuscriptCanvas=document.createElement('canvas');manuscriptCanvas.width=pageCanvas.width;manuscriptCanvas.height=pageCanvas.height;const page=new T.CanvasTexture(pageCanvas);page.colorSpace=T.SRGBColorSpace;page.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const stack=[];for(let i=0;i<3;i++){const p=group(px+(i-1)*.045,ty+.012+i*.013,pz+(i-1)*.05,(i-1)*.045);stack.push(box(1,.012,1,i===0?paperEdge:cream,0,0,0,p))}
stack.push(box(1,.017,1,cream,px,py-.009,pz));
const sheet=mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:page,toneMapped:false}),px,py+.002,pz);sheet.rotation.x=-Math.PI/2;sheet.castShadow=false;sheet.receiveShadow=false;
const source=document.querySelector('.document-page');
let crop={x:0,y:0,w:pageCanvas.width,h:pageCanvas.height},lastBlend=-1;
function paintManuscript(){
 const c=manuscriptCanvas.getContext('2d'),w=manuscriptCanvas.width,h=manuscriptCanvas.height;
 c.fillStyle='#fcfaf3';c.fillRect(0,0,w,h);
 c.fillStyle='#35342e';c.font='600 35px Georgia';c.fillText('Motivation letter',105,143);
 c.fillStyle='#77736a';c.font='24px Georgia';c.fillText('First draft',105,196);
 c.strokeStyle='#d7d0c4';c.lineWidth=2;c.beginPath();c.moveTo(105,232);c.lineTo(w-105,232);c.stroke();
 c.fillStyle='#35342e';c.font='29px Georgia';
 const words=(source.querySelector('#panel-original p')?.textContent.trim()||'').split(/\s+/);let line='',y=300;
 for(const word of words){const next=line?line+' '+word:word;if(c.measureText(next).width>w-210&&line){c.fillText(line,105,y);line=word;y+=48}else line=next}
 if(line)c.fillText(line,105,y);
 c.strokeStyle='#a43d2e';c.lineWidth=2.7;c.beginPath();c.moveTo(106,312);c.lineTo(495,312);c.stroke();
 c.fillStyle='#a43d2e';c.font='italic 26px Georgia';c.fillText('Start with a scene.',w-352,y+84);
 c.strokeStyle='#a43d2e';c.beginPath();c.moveTo(w-355,y+65);c.quadraticCurveTo(w-400,y+15,530,360);c.stroke();
 c.fillStyle='#9c968a';c.font='21px Georgia';c.textAlign='center';c.fillText('1',w/2,h-80);c.textAlign='start';
}
function blendPage(p,force=false){const x=Math.max(0,Math.min(1,(p-.80)/.18)),alpha=x*x*(3-2*x);if(!force&&Math.abs(alpha-lastBlend)<.004)return;lastBlend=alpha;const ctx=pageCanvas.getContext('2d');ctx.globalAlpha=1;ctx.fillStyle='#f8f3e7';ctx.fillRect(0,0,pageCanvas.width,pageCanvas.height);ctx.globalAlpha=1-alpha;ctx.drawImage(manuscriptCanvas,0,0);if(alpha>0&&liveCanvas.width>0){ctx.globalAlpha=alpha;ctx.drawImage(liveCanvas,crop.x,crop.y,crop.w,crop.h)}ctx.globalAlpha=1;page.needsUpdate=true}
paintManuscript();blendPage(0,true);
// Paint the actual first viewport of the existing document into the physical sheet.
// No duplicate HTML, floating panels, or perspective-transformed DOM.
function paintPage(){
 const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
 const scale=Math.min(1.8,2048/Math.max(w,h));liveCanvas.width=Math.round(w*scale);liveCanvas.height=Math.round(h*scale);
 const ctx=liveCanvas.getContext('2d');ctx.scale(liveCanvas.width/w,liveCanvas.height/h);const base=source.getBoundingClientRect();
 ctx.fillStyle=getComputedStyle(source).backgroundColor;ctx.fillRect(0,0,w,h);
 const rect=r=>({x:r.left-base.left,y:r.top-base.top,w:r.width,h:r.height});
 const visible=r=>r.w>0&&r.h>0&&r.y<h&&r.y+r.h>0&&r.x<w&&r.x+r.w>0;
 function fill(color,x,y,w,h){if(!color||color==='transparent'||color==='rgba(0, 0, 0, 0)'||w<=0||h<=0)return;ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function walk(el){
  if(el.hidden)return;const s=getComputedStyle(el);if(s.display==='none')return;const r=rect(el.getBoundingClientRect());if(!visible(r))return;
  fill(s.backgroundColor,r.x,r.y,r.w,r.h);
  const sides=['Top','Right','Bottom','Left'];for(const side of sides){const n=parseFloat(s['border'+side+'Width'])||0;if(!n||s['border'+side+'Style']==='none')continue;const color=s['border'+side+'Color'];if(side==='Top')fill(color,r.x,r.y,r.w,n);if(side==='Bottom')fill(color,r.x,r.y+r.h-n,r.w,n);if(side==='Left')fill(color,r.x,r.y,n,r.h);if(side==='Right')fill(color,r.x+r.w-n,r.y,n,r.h)}
  for(const node of el.childNodes){
   if(node.nodeType===1){walk(node);continue}if(node.nodeType!==3||!node.textContent.trim())continue;
   ctx.font=s.fontStyle+' '+s.fontWeight+' '+s.fontSize+' '+s.fontFamily;ctx.fillStyle=s.color;ctx.textBaseline='alphabetic';if('letterSpacing' in ctx)ctx.letterSpacing=s.letterSpacing==='normal'?'0px':s.letterSpacing;
   const range=document.createRange();const str=node.textContent;const tokens=Array.from(str.matchAll(/\S+/g));let line=null;const lines=[];
   for(const token of tokens){range.setStart(node,token.index);range.setEnd(node,token.index+token[0].length);const rr=rect(range.getBoundingClientRect());if(!rr.w||!rr.h)continue;if(!line||Math.abs(line.y-rr.y)>2){line={x:rr.x,y:rr.y,h:rr.h,first:token.index,last:token.index+token[0].length};lines.push(line)}else line.last=token.index+token[0].length}
   for(const l of lines){if(l.y>h||l.y+l.h<0)continue;let text=str.slice(l.first,l.last).replace(/\s+/g,' ');if(s.textTransform==='uppercase')text=text.toUpperCase();else if(s.textTransform==='lowercase')text=text.toLowerCase();const m=ctx.measureText(text);const ascent=m.fontBoundingBoxAscent??parseFloat(s.fontSize)*.8,descent=m.fontBoundingBoxDescent??parseFloat(s.fontSize)*.2;ctx.fillText(text,l.x,l.y+(l.h-ascent-descent)/2+ascent)}
  }
 }
 walk(source);blendPage(window.editorialProgress||0,true);
}
function sizePaper(aspect){for(const m of stack){m.scale.x=pw;m.scale.z=ph}sheet.scale.set(pw,ph,1);const viewH=Math.min(ph,pw/aspect),viewW=viewH*aspect;crop={x:(1-viewW/pw)*pageCanvas.width/2,y:(1-viewH/ph)*pageCanvas.height/2,w:viewW/pw*pageCanvas.width,h:viewH/ph*pageCanvas.height};paintPage()}
function book(x,y,z,w,d,h,color,angle,title){const b=group(x,y,z,angle),cover=mat(color);box(w-.045,h-.026,d-.045,paperEdge,0,h/2,0,b);box(w,.022,d,cover,0,.011,0,b);box(w,.022,d,cover,0,h-.011,0,b);box(.044,h,d,cover,-w/2+.022,h/2,0,b);const label=tex(512,512,(c,W,H)=>{c.fillStyle=color;c.fillRect(0,0,W,H);c.strokeStyle='#b8a675';c.lineWidth=3;c.strokeRect(32,32,W-64,H-64);c.fillStyle='#e5d5a9';c.textAlign='center';c.font='28px Georgia';c.fillText('EDITORIAL LIBRARY',256,122);c.font='46px Georgia';title.split('|').forEach((s,i)=>c.fillText(s,256,218+i*52));c.font='22px Georgia';c.fillText('S. TIWARI',256,420)});const top=mesh(new T.PlaneGeometry(w-.03,d-.03),new T.MeshStandardMaterial({map:label,roughness:.9}),0,h+.001,0,b);top.rotation.x=-Math.PI/2;top.castShadow=false}
book(-2.05,ty,-.22,1.15,1.52,.23,'#605548',-.12,'THE|NOTEBOOK');book(-2.03,ty+.23,-.23,1.03,1.42,.2,'#a14837',.045,'ON|WRITING');book(-2.07,ty+.43,-.24,.94,1.34,.19,'#344a3b',-.14,'STYLE|MANUAL');
const pencil=group(1.67,ty+.055,.68,-.23);cylinder(.034,.034,1.32,red,0,0,0,pencil).rotation.x=Math.PI/2;cylinder(0,.034,.16,mat('#cfac79'),0,0,-.74,pencil).rotation.x=-Math.PI/2;cylinder(0,.014,.07,black,0,0,-.84,pencil).rotation.x=-Math.PI/2;cylinder(.036,.036,.1,brass,0,0,.69,pencil).rotation.x=Math.PI/2;cylinder(.032,.032,.1,mat('#b47766'),0,0,.78,pencil).rotation.x=Math.PI/2;
const cup=group(2.22,ty,-.16,.2);cylinder(.35,.31,.045,white,0,.025,0,cup);cylinder(.226,.175,.35,white,0,.218,0,cup,true);cylinder(.22,.19,.025,coffee,0,.369,0,cup);torus(.226,.016,white,0,.398,0,cup).rotation.x=Math.PI/2;torus(.13,.037,white,.255,.24,0,cup).scale.y=1.1;
const lamp=group(2.05,ty,-1.42);cylinder(.33,.38,.07,green,0,.035,0,lamp);cylinder(.11,.13,.12,brass,0,.13,0,lamp);rod(v(0,.17,0),v(-.22,.96,0),.035,brass,lamp);rod(v(-.22,.96,0),v(-.71,1.25,.22),.035,brass,lamp);mesh(new T.SphereGeometry(.07,20,16),green,-.22,.96,0,lamp);const shade=new T.Group();shade.position.set(-.71,1.2,.22);shade.rotation.z=-.25;lamp.add(shade);cylinder(.11,.36,.31,green,0,0,0,shade,true);torus(.36,.018,brass,0,-.155,0,shade).rotation.x=Math.PI/2;mesh(new T.SphereGeometry(.105,24,16),new T.MeshStandardMaterial({color:'#fff0c0',emissive:'#ffcc79',emissiveIntensity:1.6}),0,-.08,0,shade);const light=new T.PointLight(0xffd69d,4,3,2);light.position.set(-.71,1.02,.22);lamp.add(light);
const glasses=group(-1.15,ty+.048,1.36,.16);for(const x of [-.2,.2]){const g=torus(.17,.019,black,x,0,0,glasses);g.rotation.x=Math.PI/2;g.scale.set(1,.78,1)}rod(v(-.04,0,0),v(.04,0,0),.016,black,glasses);rod(v(-.37,0,0),v(-.42,.04,-.42),.014,black,glasses);rod(v(.37,0,0),v(.42,.04,-.42),.014,black,glasses);
const note=group(2.04,ty+.015,1.19,.15);box(.67,.025,.53,mat('#e6cf9e'),0,0,0,note);const nt=tex(512,400,(c,w,h)=>{c.fillStyle='#e6cf9e';c.fillRect(0,0,w,h);c.font='italic 53px Georgia';c.fillStyle='#78513d';c.fillText('Make it',42,145);c.fillText('clearer.',42,210);c.strokeStyle='#9c3d30';c.lineWidth=4;c.beginPath();c.moveTo(40,234);c.lineTo(315,245);c.stroke()});mesh(new T.PlaneGeometry(.66,.52),new T.MeshStandardMaterial({map:nt}),0,.014,0,note).rotation.x=-Math.PI/2;
const start=new T.Vector3(),end=new T.Vector3(),focus=v(px,py+.002,pz),startAim=new T.Vector3(),aim=new T.Vector3();let visible=true,queued=false;
const ease=x=>x*x*(3-2*x);
function setup(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();sizePaper(camera.aspect);const mobile=w<=600,medium=w<=850;start.set(mobile?6.8:6.6,mobile?9.9:7.4,mobile?11.7:8.9);startAim.set(mobile?0:medium?-1.05:-2.45,mobile?3.75:medium?1.25:.95,0);
// At the final position the sheet covers exactly the viewport, with no separate page entering.
const distance=Math.min(ph,pw/camera.aspect)/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)));end.set(px,focus.y+distance,pz);draw()}
function draw(){queued=false;if(!visible)return;const p=motion.matches?0:Math.max(0,Math.min(1,window.editorialProgress||0));const t=ease(p);camera.position.lerpVectors(start,end,t);const center=ease(Math.min(1,p/.46));aim.lerpVectors(startAim,focus,center);camera.up.set(0,1-t,-t).normalize();camera.lookAt(aim);blendPage(p);renderer.render(scene,camera)}
function request(){if(!queued){queued=true;requestAnimationFrame(draw)}}addEventListener('editorial-scroll',request);addEventListener('resize',setup);motion.addEventListener?.('change',request);if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)request()}).observe(host);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();host.classList.remove('ready')});renderer.domElement.addEventListener('webglcontextrestored',()=>{setup();host.classList.add('ready')});setup();host.classList.add('ready');requestAnimationFrame(()=>{paintPage();request()});document.fonts?.ready.then(()=>{paintPage();request()});source.addEventListener('click',()=>{requestAnimationFrame(()=>{paintPage();request()})});
}catch(e){console.warn('Editorial desk: using illustrated fallback.',e);host.classList.remove('ready')}
