// Walkable master suite. The model comes from the designer's SketchUp file; light is baked in Blender.
const GRID='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/wAAAAAAAAH/gAAAAAAAAf+AAAAAAAAB/4AAAAAAAAH/AAAAAAAAAf4AAAAAAAAD+AAAH//////gAAAf/////wAAAAAD///+AAAAAAAA//4AAAAAAAB//gAAAAAAAH/8AAAAAAAAf/wAAAAAAAB//AAAAAAAAH/+AAAAAAAAf/8AAAAAAAB//wAAAAAAAH//gAAAAAAAf/wAAAAAAAB/8AAAAAAAAH/gAAAAAAAAf+AAAAAAAAB/4AAAAAAAAH/gAAAAAAAAf+AAAAAAAAB/4AAAAAAAAH/gAAAAAAAAf/AAAAAAAAB/+AAAAAAAAH//AAAAAAAAf/8AAAAAAAD//wAAAAAD////gAAA/////wAAAAH////+AAAAA/////wAAAAH/////AAAAAf////8AAAAB/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

const $=id=>document.getElementById(id), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const touch=matchMedia('(pointer:coarse)').matches, weak=(navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||4)<=3;
let low=touch&&weak;
const LIGHT_MAX=12, ENV_MAX=8, EYE=1.52;
// places: where you stand (x,z) and what you look at, in metres
const STOPS=[
 {n:'Entrance',p:[5.45,-.8],l:[1.6,1.15,-3.3]},
 {n:'Bed',p:[4.25,-2.62],l:[0,1.2,-2.62]},
 {n:'Tapestry',p:[2.75,-4.05],l:[.2,1.45,-2.25]},
 {n:'Window',p:[2.0,-1.32],l:[3.3,1.35,-4.8]},
 {n:'Wardrobe',p:[3.95,-3.3],l:[2.5,1.35,-.2]},
 {n:'Dressing table',p:[3.85,-3.2],l:[6.0,1.12,-2.75]},
 {n:'Whole room',p:[1.35,-4.2],l:[5.2,1.15,-1.9]}];

const fail=s=>{$('msg').textContent=TR(s); $('load').classList.remove('done'); if(!$('load').querySelector('a')){const a=document.createElement('a'); a.href='../#p-villa-01'; a.textContent=TR('See the photos instead'); $('load').append(a);}};
if(!document.createElement('canvas').getContext('webgl2')){$('bar').parentElement.hidden=true; fail('This device cannot show the 3D room.'); throw Error('WebGL2 unavailable');}
const canvas=$('view'), renderer=new THREE.WebGLRenderer({canvas,antialias:!low,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:touch?1.6:2));
// AgX with a little more contrast, to sit close to the designer's renders
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
 'vec3 CustomToneMapping( vec3 color ) { color=AgXToneMapping(color); float g=dot(color,vec3(.2126,.7152,.0722)); color=max(mix(vec3(g),color,1.04),0.); return pow(color,vec3(1.10))*1.04; }');
renderer.toneMapping=THREE.CustomToneMapping; renderer.toneMappingExposure=1.5;
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(60,1,.03,40);
let dirty=true; const draw=()=>{dirty=true};

// ---- loading, with real progress
const FILES={glb:'room.glb',lm:low?'light-s.webp':'light.webp',env:'env.jpg',garden:'garden.jpg',stone:'stone.jpg'}, SIZE={"room.glb": 10195472, "light.webp": 225216, "light-s.webp": 85514, "env.jpg": 65716, "garden.jpg": 14618, "stone.jpg": 4213};
let got=0; const total=()=>Object.keys(FILES).reduce((s,k)=>s+SIZE[FILES[k]],0);
async function pull(name){
  const r=await fetch(name); if(!r.ok) throw Error(name+' '+r.status);
  if(!r.body) return r.arrayBuffer();
  const rd=r.body.getReader(), parts=[]; let n=0;
  for(;;){const {done,value}=await rd.read(); if(done) break; parts.push(value); n+=value.length; got+=value.length;
    const f=Math.min(got/total(),1); $('bar').style.width=f*100+'%'; $('msg').textContent=LANG==='ar'?`جارٍ تحميل الغرفة، ${(got/1e6).toFixed(1)} من ${(total()/1e6).toFixed(1)} ميقا`:`Loading the room, ${(got/1e6).toFixed(1)} of ${(total()/1e6).toFixed(1)} MB`;}
  const out=new Uint8Array(n); let o=0; for(const p of parts){out.set(p,o); o+=p.length} return out.buffer;}
async function tex(name,type,srgb=true){const b=await createImageBitmap(new Blob([await pull(name)],{type}),{imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'});
  const t=new THREE.Texture(b); t.flipY=false; if(srgb) t.colorSpace=THREE.SRGBColorSpace; t.needsUpdate=true; return t;}

// ---- materials: every surface reads baked light; shiny ones add reflections of the room
const patch=(m,cfg)=>{m.onBeforeCompile=s=>{
    if(cfg.v){s.uniforms.uMax={value:cfg.v};
      s.vertexShader='attribute vec4 color;varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=color.rgb;');
      s.fragmentShader='varying vec3 vL;uniform float uMax;\n'+s.fragmentShader;}
    if(cfg.basic) s.fragmentShader=s.fragmentShader.replace('vec3 outgoingLight = reflectedLight.indirectDiffuse;','vec3 outgoingLight = reflectedLight.indirectDiffuse*vL*vL*uMax;');
    else s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',THREE.ShaderChunk.lights_fragment_maps
        .replace('iblIrradiance += getIBLIrradiance( geometryNormal );',cfg.v?'irradiance += vL*vL*uMax*PI;':'')
        +(cfg.glass||cfg.metal?'':'\nradiance*=smoothstep(0.,1.1,dot(irradiance,vec3(.33)));'));};
  m.customProgramCacheKey=()=>JSON.stringify([!!cfg.v,!!cfg.basic,!!cfg.glass,!!cfg.metal]); return m;};
const shine=d=>d.m>.4?1:.42;
function material(d,map,T){
  const color=new THREE.Color(...d.rgb), side=THREE.DoubleSide, base=map?{map,side}:{color,side};
  if(d.c==='L'){const lm={lightMap:T.lm,lightMapIntensity:LIGHT_MAX*Math.PI};
    return d.b?new THREE.MeshBasicMaterial({...base,...lm}):patch(new THREE.MeshStandardMaterial({...base,...lm,roughness:d.r,metalness:d.m,envMap:T.env,envMapIntensity:ENV_MAX*shine(d)}),{metal:d.m>.4});}
  if(d.c==='V') return d.b?patch(new THREE.MeshBasicMaterial(base),{v:d.x,basic:1}):patch(new THREE.MeshStandardMaterial({...base,roughness:d.r,metalness:d.m,envMap:T.env,envMapIntensity:ENV_MAX*shine(d)}),{v:d.x,metal:d.m>.4});
  if(d.c==='E'){const e=new THREE.Color(...d.e); if(d.k!=='lamp') return new THREE.MeshBasicMaterial({color:e.multiplyScalar(Math.min(1,4/e.r)),side});
    const stoneLit=d.n==='alabaster', m=new THREE.MeshBasicMaterial({map:T.stone,color:stoneLit?new THREE.Color(2.1,1.5,1.0):new THREE.Color(1.35,.98,.62),side}); if(!stoneLit) m.map=null;
    m.onBeforeCompile=s=>{ // glows in the middle, softens at the edges like lit stone and paper
      s.vertexShader='varying vec3 vN,vV;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvN=normalMatrix*normal;vV=-mvPosition.xyz;');
      s.fragmentShader='varying vec3 vN,vV;\n'+s.fragmentShader.replace('vec3 outgoingLight = reflectedLight.indirectDiffuse;','float f=abs(dot(normalize(vN),normalize(vV)));vec3 outgoingLight = reflectedLight.indirectDiffuse*mix(vec3(.34,.27,.2),vec3(1.12),smoothstep(0.,1.,f));');};
    m.customProgramCacheKey=()=>'lamp'; return m;}
  if(d.k==='sheer') return new THREE.MeshBasicMaterial({color:new THREE.Color(5.2,4.8,4.1),transparent:true,opacity:.2,depthWrite:false,side});
  const dark=d.a>.4&&d.rgb[0]<.2; return patch(new THREE.MeshStandardMaterial({color,transparent:true,opacity:dark?.3:Math.min(d.a,.3),roughness:dark?.12:.05,metalness:0,envMap:T.env,envMapIntensity:ENV_MAX*(dark?.22:.5),depthWrite:false,side}),{glass:1});}

function boxUV(g){ // soft veins on the alabaster blocks
  const p=g.attributes.position,uv=new Float32Array(p.count*2),b=new THREE.Vector3(); g.computeBoundingBox();
  for(let i=0;i<p.count;i++){b.fromBufferAttribute(p,i); uv[i*2]=(b.x+b.z*1.3)*4.1; uv[i*2+1]=b.y*3.3+b.z*.8;} g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}

async function start(){
  const [glb,lm,env,garden,stone]=await Promise.all([pull(FILES.glb),tex(FILES.lm,'image/webp'),tex(FILES.env,'image/jpeg'),tex(FILES.garden,'image/jpeg'),tex(FILES.stone,'image/jpeg')]);
  $('msg').textContent=TR('Opening the door'); await new Promise(r=>setTimeout(r,30));
  lm.channel=1; lm.generateMipmaps=false; lm.minFilter=THREE.LinearFilter; stone.wrapS=stone.wrapT=THREE.RepeatWrapping; stone.generateMipmaps=true;
  env.flipY=false; env.mapping=THREE.EquirectangularReflectionMapping; const envC=document.createElement('canvas'); envC.width=env.image.width; envC.height=env.image.height; envC.getContext('2d').drawImage(env.image,0,0);
  const envT=new THREE.CanvasTexture(envC); envT.mapping=THREE.EquirectangularReflectionMapping; envT.colorSpace=THREE.SRGBColorSpace;
  const pm=new THREE.PMREMGenerator(renderer); const T={lm,stone,env:pm.fromEquirectangular(envT).texture}; pm.dispose();
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb,'');
  gltf.scene.traverse(o=>{if(!o.isMesh) return; const d=o.material.userData, map=o.material.map;
    if(d.k==='mirror'||d.n==='CBR0111105'){ // window glass is left out: only the garden glow matters behind the sheers
     o.visible=false; return;}
    if(map){map.anisotropy=low?2:8;}
    if(d.n==='alabaster') boxUV(o.geometry);
    o.material=material(d,map,T); o.matrixAutoUpdate=false; o.updateMatrix(); if(d.c==='G') o.renderOrder=d.k==='sheer'?2:3;});
  scene.add(gltf.scene);
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(13,8),new THREE.MeshBasicMaterial({map:garden,color:new THREE.Color(7.5,7.3,6.6)})); garden.flipY=false; garden.wrapT=THREE.RepeatWrapping; garden.repeat.y=-1; sky.position.set(3.5,3,-8.5); scene.add(sky);
  // the smoked mirror behind the dressing table
  const mg=new THREE.PlaneGeometry(1.782,3.2);
  const mir=low?new THREE.Mesh(mg,new THREE.MeshStandardMaterial({color:new THREE.Color(.17,.115,.09),roughness:.12,metalness:1,envMap:T.env,envMapIntensity:ENV_MAX})):new Reflector(mg,{textureWidth:touch?640:1024,textureHeight:touch?900:1100,multisample:touch?0:4,shader:{name:'Smoked',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},
    vertexShader:'uniform mat4 textureMatrix;varying vec4 vUv;void main(){vUv=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D tDiffuse;varying vec4 vUv;\n#include <common>\nvoid main(){vec3 c=texture2DProj(tDiffuse,vUv).rgb;gl_FragColor=vec4(c*vec3(.30,.215,.17)+vec3(.004,.002,.001),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}});
  mir.position.set(6.0965,1.6,-2.9465); mir.rotation.y=-Math.PI/2; scene.add(mir);
  resize(); const s=STOPS[1]; pos.set(s.p[0],EYE,s.p[1]); aim(s.l); yaw=yawT; pitch=pitchT; mark(1);
  renderer.compile(scene,camera); renderer.render(scene,camera); $('load').classList.add('done'); requestAnimationFrame(tick);
}

// ---- walking: a 10 cm grid of free floor, shortest path around the furniture
const GX=64,GY=50,bits=Uint8Array.from(atob(GRID),c=>c.charCodeAt(0)), free=(x,y)=>x>=0&&y>=0&&x<GX&&y<GY&&(bits[(y*GX+x)>>3]>>(7-((y*GX+x)&7))&1);
const cell=(x,z)=>[Math.floor(x*10),Math.floor(-z*10)], ok=(x,z)=>free(...cell(x,z));
function nearest(x,z){let b=null,bd=1e9; for(let j=0;j<GY;j++)for(let i=0;i<GX;i++) if(free(i,j)){const d=(i+.5-x*10)**2+(j+.5+z*10)**2; if(d<bd){bd=d;b=[i,j]}} return b;}
function clear(ax,az,bx,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.04)||1; for(let i=0;i<=n;i++) if(!ok(ax+(bx-ax)*i/n,az+(bz-az)*i/n)) return false; return true;}
function route(ax,az,bx,bz){
  const s=nearest(ax,az), g=nearest(bx,bz), id=(x,y)=>y*GX+x, G=new Float32Array(GX*GY).fill(1e9), from=new Int32Array(GX*GY).fill(-1), open=new Set([id(...s)]); G[id(...s)]=0;
  const h=k=>Math.hypot(k%GX-g[0],(k/GX|0)-g[1]);
  while(open.size){let c=-1,b=1e9; for(const k of open){const f=G[k]+h(k); if(f<b){b=f;c=k}} if(c===id(...g)) break; open.delete(c); const x=c%GX,y=c/GX|0;
    for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy||!free(x+dx,y+dy)||!free(x+dx,y)||!free(x,y+dy)) continue; const k=id(x+dx,y+dy),t=G[c]+Math.hypot(dx,dy); if(t<G[k]){G[k]=t;from[k]=c;open.add(k)}}}
  const p=[]; for(let k=id(...g);k>=0;k=from[k]) p.push([(k%GX+.5)/10,-((k/GX|0)+.5)/10]); p.reverse(); if(ok(bx,bz)) p.push([bx,bz]);
  const out=[]; let i=0; let cur=[ax,az]; while(i<p.length){let j=p.length-1; while(j>i&&!clear(...cur,...p[j])) j--; out.push(p[j]); cur=p[j]; i=j+1;} return out;}

const pos=new THREE.Vector3(4.2,EYE,-2.6); let yaw=0,pitch=0,yawT=0,pitchT=0,path=[],speed=0,vy=0,vp=0,zoom=1,active=-1,touring=false,wait=0;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function aim(l,from=pos){const dx=l[0]-from.x,dy=l[1]-EYE,dz=l[2]-from.z; yawT=yaw+wrap(Math.atan2(-dx,-dz)-yaw); pitchT=Math.atan2(dy,Math.hypot(dx,dz));}
function mark(i){active=i; [...$('stops').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i)); if(i>=0&&!still) $('stops').children[i].scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});}
function go(i){const s=STOPS[i]; mark(i); aim(s.l,{x:s.p[0],z:s.p[1]}); if(still){pos.set(s.p[0],EYE,s.p[1]); yaw=yawT; pitch=pitchT; path=[];} else path=route(pos.x,pos.z,...s.p); draw();}
function tour(on){touring=on; wait=0; $('tour').setAttribute('aria-pressed',on); $('tour').textContent=TR(on?'Stop tour':'Play tour'); if(on) go((active+1)%STOPS.length); draw();}
const hush=()=>{$('hint').style.opacity=0};
STOPS.forEach((s,i)=>{const b=document.createElement('button'); b.textContent=TR(s.n); b.id='stop-'+i; b.onclick=()=>{if(touring) tour(false); hush(); go(i);}; $('stops').append(b);});
$('tour').onclick=()=>{hush(); tour(!touring);};

// floor marker where a tap lands
const ring=new THREE.Mesh(new THREE.RingGeometry(.13,.165,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xfff3e4,transparent:true,opacity:0,depthWrite:false})); ring.position.y=.035; ring.renderOrder=4; scene.add(ring);
const ptr=new Map(); let moved=0,t0=0,pinch=0; const ray=new THREE.Raycaster(), ndc=new THREE.Vector2();
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId,[e.clientX,e.clientY]); if(ptr.size===1){moved=0;t0=e.timeStamp;vy=vp=0;} pinch=0; canvas.classList.add('drag'); if(touring) tour(false);});
canvas.addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId); if(!q) return; const dx=e.clientX-q[0],dy=e.clientY-q[1]; q[0]=e.clientX;q[1]=e.clientY;
  if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(pinch){zoom=THREE.MathUtils.clamp(zoom*pinch/d,.55,1.12); fov();} pinch=d; moved=99; return;}
  moved+=Math.abs(dx)+Math.abs(dy); if(moved<6) return; const k=camera.fov/canvas.clientHeight*Math.PI/180*1.15; vy=dx*k; vp=dy*k; yaw+=vy; pitch=THREE.MathUtils.clamp(pitch+vp,-1.15,1.15); yawT=yaw; pitchT=pitch; hush(); draw();});
const up=e=>{if(!ptr.delete(e.pointerId)) return; if(!ptr.size) canvas.classList.remove('drag'); if(e.type==='pointerup'&&moved<8&&e.timeStamp-t0<450) tap(e);};
canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up);
function tap(e){ndc.set(e.clientX/canvas.clientWidth*2-1,1-e.clientY/canvas.clientHeight*2); ray.setFromCamera(ndc,camera); const d=ray.ray.direction,o=ray.ray.origin; let r=d.y<-.05?-o.y/d.y:1.6; r=Math.min(r,7);
  const n=nearest(o.x+d.x*r,o.z+d.z*r), x=(n[0]+.5)/10, z=-(n[1]+.5)/10; hush(); mark(-1); yawT=yaw; pitchT=pitch; if(still){pos.x=x;pos.z=z;path=[];} else path=route(pos.x,pos.z,x,z); ring.position.x=x; ring.position.z=z; ring.material.opacity=.95; draw();}
canvas.addEventListener('wheel',e=>{e.preventDefault(); if(touring) tour(false); step(-Math.sign(e.deltaY)*.16,0);},{passive:false});
function step(f,s){const c=Math.cos(yaw),n=Math.sin(yaw),dx=-n*f+c*s,dz=-c*f-n*s; path=[]; if(ok(pos.x+dx,pos.z)) pos.x+=dx; if(ok(pos.x,pos.z+dz)) pos.z+=dz; if(active>=0) mark(-1); draw();}
const keys=new Set(), K={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',KeyA:'l',KeyD:'r',ArrowLeft:'tl',ArrowRight:'tr'};
addEventListener('keydown',e=>{const k=K[e.code]; if(!k||e.target.tagName==='BUTTON'&&/Arrow/.test(e.code)) return; e.preventDefault(); if(touring) tour(false); hush(); keys.add(k); draw();}); addEventListener('keyup',e=>keys.delete(K[e.code])); addEventListener('blur',()=>keys.clear());

function fov(){const a=camera.aspect; camera.fov=(a<.8?74:a<1.2?66:56)*zoom; camera.updateProjectionMatrix(); draw();}
function resize(){const w=innerWidth,h=innerHeight; renderer.setSize(w,h,false); camera.aspect=w/h; fov();} addEventListener('resize',resize);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault(); fail('The 3D view stopped. Reload the page to open it again.');});

let last=performance.now(),slow=0,seen=0;
function tick(now){
  requestAnimationFrame(tick); const dt=Math.min((now-last)/1000,.05), raw=now-last; last=now; let m=dirty; dirty=false;
  if(keys.size){const v=1.5*dt; step(((keys.has('f')?1:0)-(keys.has('b')?1:0))*v,((keys.has('r')?1:0)-(keys.has('l')?1:0))*v); const t=((keys.has('tl')?1:0)-(keys.has('tr')?1:0))*1.4*dt; yaw+=t; yawT+=t; m=true;}
  if(path.length){const [x,z]=path[0],dx=x-pos.x,dz=z-pos.z,d=Math.hypot(dx,dz); let rest=d; for(let i=1;i<path.length;i++) rest+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
    speed+=(Math.min(1.55,.25+rest*1.5)-speed)*Math.min(1,dt*4); const s=speed*dt; if(d<=s){pos.x=x;pos.z=z;path.shift();} else{pos.x+=dx/d*s;pos.z+=dz/d*s;} m=true;} else speed=0;
  if(!ptr.size){if(Math.abs(vy)+Math.abs(vp)>2e-4&&!still){yaw+=vy;pitch=THREE.MathUtils.clamp(pitch+vp,-1.15,1.15);yawT=yaw;pitchT=pitch;vy*=.92;vp*=.92;m=true;}
    const a=yawT-yaw,b=pitchT-pitch; if(Math.abs(a)+Math.abs(b)>4e-4){const k=1-Math.exp(-dt*(path.length?1.7:2.6)); yaw+=a*k; pitch+=b*k; m=true;}}
  if(touring&&!path.length){wait+=dt; if(!still){yaw+=dt*.035; yawT=yaw; m=true;} if(wait>5){wait=0; go((active+1)%STOPS.length);}}
  if(ring.material.opacity>0){ring.material.opacity=Math.max(0,ring.material.opacity-dt*(path.length?.45:1.6)); m=true;}
  if(m){camera.position.copy(pos); camera.rotation.set(pitch,yaw,0,'YXZ'); renderer.render(scene,camera);
    if(raw<200){seen++; if(raw>38) slow++; if(seen>=70){if(slow/seen>.6&&renderer.getPixelRatio()>.9){renderer.setPixelRatio(Math.max(.85,renderer.getPixelRatio()*.78)); resize();} seen=slow=0;}}}
}
self.room={go,pos,look(y,p){yaw=yawT=y;pitch=pitchT=p;path=[];draw();},renderer,camera};
$('tour').textContent=TR('Play tour'); addEventListener('langchange',()=>{STOPS.forEach((s,i)=>$('stop-'+i).textContent=TR(s.n)); $('tour').textContent=TR(touring?'Stop tour':'Play tour');});
start().catch(e=>{console.error(e); fail('The room could not load. Check your connection and reload the page.');});
