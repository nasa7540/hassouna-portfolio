'use strict';
// The entrance is drawn live from the original 1920×1080 renders: a plaster wall with three arches, and a
// camera that walks Awj → Villa 03 → Sara Coffee and back. Text stays HTML, so it is sharp and bilingual.
(()=>{
const $=i=>document.getElementById(i),root=document.documentElement,sec=$('entrance'),cv=$('gl'),wall=$('wall'),cap=$('cap');
const calm=matchMedia('(prefers-reduced-motion:reduce)'),KEYS=['awj','villa-03','sara'];
const FX={wide:[986,891,823],tall:[978,916,777]},FY=[520,520,540];          // what each render centres on, in image px
const PAINT={cx:990,b:694,hw:122,h:414,round:1},DOOR={cx:882,b:692,hw:127,h:364,round:0}; // the ways through, in image px
const T={in:[.7,2.0],capA:[1.8,3.05],burn:[2.75,3.6],p1:[3.05,4.25],capB:[4.1,5.45],door:[5.35,6.2],p2:[5.55,6.75],capC:[6.6,8.15],out:[8.15,9.75],end:9.9};

const FS=`#version 300 es
precision highp float;out vec4 o;uniform vec2 uR,uPar;uniform float uD,uU,uX,uDim,uT,uB;uniform int uM,uK;uniform vec3 uN,uF,uI[3],uH;uniform vec4 uA[3];uniform sampler2D x0,x1,x2,xn;
const vec2 S=vec2(1920.,1080.);
vec3 cub(sampler2D s,vec2 q){vec2 c=floor(q-.5)+.5,f=q-c,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),d=f*(.5+f*(2.-1.5*f)),e=f*f*(-.5+.5*f),m=b+d,p0=(c-1.)/S,p1=(c+d/m)/S,p2=(c+2.)/S;
 vec3 r=textureLod(s,vec2(p1.x,p0.y),0.).rgb*m.x*a.y+textureLod(s,vec2(p0.x,p1.y),0.).rgb*a.x*m.y+textureLod(s,p1,0.).rgb*m.x*m.y+textureLod(s,vec2(p2.x,p1.y),0.).rgb*e.x*m.y+textureLod(s,vec2(p1.x,p2.y),0.).rgb*m.x*e.y;
 return max(r/(m.x*a.y+a.x*m.y+m.x*m.y+e.x*m.y+m.x*e.y),0.);}
vec3 tx(int k,vec2 q,float z){q=clamp(q,vec2(.5),S-.5);float l=-log2(max(z*uD,.02));vec2 u=q/S;
 if(l>0.){l=max(l-.35,0.);return k==0?textureLod(x0,u,l).rgb:k==1?textureLod(x1,u,l).rgb:textureLod(x2,u,l).rgb;}
 return k==0?cub(x0,q):k==1?cub(x1,q):cub(x2,q);}
float arch(vec2 p,vec4 a,float rd){float sp=a.y-a.w+a.z*rd;if(rd>.5&&p.y<sp)return length(p-vec2(a.x,sp))-a.z;return max(abs(p.x-a.x)-a.z,max(p.y-a.y,(a.y-a.w)-p.y));}
vec2 nrm(vec2 p,vec4 a){float sp=a.y-a.w+a.z;if(p.y<sp)return normalize(p-vec2(a.x,sp)+1e-4);return abs(p.x-a.x)-a.z>p.y-a.y?vec2(sign(p.x-a.x),0.):vec2(0.,1.);}
vec3 plaster(vec2 p){vec2 q=p/uU;float a=texture(xn,q/vec2(1500.,1150.)+vec2(uT*.0035,.31+uT*.0012)).r,b=texture(xn,q/vec2(820.,760.)+vec2(.4-uT*.005,uT*.002)).r;
 float c=smoothstep(.44,.80,a*.66+b*.38);float g=(texture(xn,q/430.).g-.5)*.05+(texture(xn,q/210.).b-.5)*.05;
 return mix(vec3(.972,.934,.868),vec3(.812,.776,.718),c)*(1.+g);}
vec3 wallAt(vec2 w){float px=1./(uD*uN.x),u=uU;vec3 c=plaster(w);
 for(int k=0;k<3;k++){vec4 a=uA[k];float d=arch(w,a,1.);if(d>26.*u)continue;
  if(d>0.){c*=1.-.10*exp(-d/(7.*u))-.10*(1.-smoothstep(0.,px+.7*u,d));continue;}
  vec2 n=nrm(w,a);float t=-d/u,lt=dot(n,normalize(vec2(-.62,-.78)));
  vec3 f=plaster(w)*mix(1.0,1.035,smoothstep(.6,2.,t));f*=1.-.13*(1.-smoothstep(0.,1.1,abs(t-3.6)));f=mix(f,vec3(1.,.97,.89),(1.-smoothstep(.2,1.,abs(t-5.6)))*(.55+.35*lt));
  vec4 b=vec4(a.x+uPar.x*2.5*u,a.y-15.*u+uPar.y*1.5*u,a.z-15.*u,a.w-30.*u);float e=arch(w,b,1.);
  vec2 m=nrm(w,b);float jl=dot(m,normalize(vec2(-.75,-.45)));vec3 j=mix(vec3(.50,.455,.385),vec3(.815,.757,.65),smoothstep(-.75,.95,jl));
  j*=(.86+.16*smoothstep(0.,9.*u,e))*(1.+(texture(xn,w/u/300.).g-.5)*.14);j=mix(j,vec3(.42,.34,.24),(1.-smoothstep(0.,1.1*u,abs(e-.7*u)))*.7);j=mix(j,vec3(.93,.80,.56),(1.-smoothstep(0.,.55*u,abs(e-1.9*u)))*.55*smoothstep(-.6,.6,jl));
  vec3 r=mix(f,j,smoothstep(-px,px,t*u-6.4*u));
  if(e<px){vec3 T=uI[k];float hv=1.+.035*(k==0?uH.x:k==1?uH.y:uH.z);vec2 ce=vec2(a.x,a.y-a.w*.45);vec2 q;float z;
   if(k==uK){vec2 s=w*uN.x+uN.yz;q=(s-uF.yz)/uF.x;z=uF.x;}else{q=(ce+(w-ce)/hv-T.yz-uPar*4.*u)/T.x;z=T.x*uN.x*hv;}
   vec3 h=tx(k,q,z);float sh=exp(e/(9.*u))*(.42-.22*jl)+exp(e/(34.*u))*.14;h*=1.-clamp(sh,0.,.85)*min(1.,2.2/uN.x+.12);r=mix(h,r,smoothstep(-px,px,e));}
  c=mix(r,c,smoothstep(-px,px,d));}
 return c;}
vec3 near(int k,vec2 p){vec2 q=(p-uN.yz)/uN.x;if(uB<.004)return tx(k,q,uN.x);vec2 c=uR*.5;vec3 s=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);for(int i=0;i<7;i++){float r=1.-uB*(float(i)+j)/7.;s+=tx(k,(c+(p-c)*r-uN.yz)/uN.x,uN.x);}return s/7.;}
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y*uD-gl_FragCoord.y)/uD;vec3 c;vec2 q=(p-uN.yz)/uN.x;float px=1./(uD*uN.x);
 if(uM==0)c=wallAt((p-uN.yz)/uN.x);
 else if(uM==1){c=near(0,p);vec4 a=vec4(990.,694.,122.,414.);float d=arch(q,a,1.);
  if(uX>0.&&d<64.){float v=(694.-q.y)/414.,n=texture(xn,q/360.).r*.6+texture(xn,q/120.).g*.4-.5,b=uX*1.3-.14+n*.22-v;float head=1.-smoothstep(.75,1.15,length((q-vec2(1003.,700.))/vec2(52.,46.)));head*=1.-smoothstep(1.4,2.6,uN.x/(uR.y/1080.));
   float in_=1.-smoothstep(-px,px,d),op=smoothstep(0.,.018,b)*in_*(1.-head);vec3 f=tx(1,(p-uF.yz)/uF.x,uF.x);f*=1.-.5*exp(d/14.);
   c=mix(c,f,op);float gl=exp(-abs(b)/.022)*in_*(1.-step(1.12,uX*1.3-.14))*(1.-head);c+=vec3(1.,.74,.36)*gl*1.15;c+=vec3(1.,.70,.34)*.24*exp(-max(d,0.)/18.)*step(0.,d)*smoothstep(64.,24.,d)*smoothstep(0.,.4,uX);}}
 else if(uM==2){c=near(1,p);vec2 g=q-vec2(882.,510.);
  if(uX>0.&&abs(g.x)<128.&&q.y>326.&&q.y<694.){float sd=g.x<0.?-1.:1.,x=abs(g.x),an=uX*1.46,cs=cos(an),sn=sin(an),D=620.;
   vec3 f=tx(2,(p-uF.yz)/uF.x,uF.x);float fr=min(128.-x,min(q.y-328.,692.-q.y));c=mix(c,f*(1.-.45*exp(-max(fr,0.)/9.)),smoothstep(-px,px,fr));
   float h=128.4-x,r=D*h/(D*cs+x*sn),Z=r*sn,yy=510.+(q.y-510.)*(D+Z)/D;
   if(r<128.4&&r>=0.&&yy>327.&&yy<693.){vec2 s=vec2(882.+sd*(128.4-r),yy);vec3 l=tx(1,s,uN.x*.8);float gx=sd<0.?s.x-770.:994.-s.x;gx=sd<0.?min(s.x-770.,866.-s.x):min(s.x-897.,994.-s.x);float gy=min(s.y-338.,684.-s.y);float gs=smoothstep(-1.,1.,min(gx,gy));
    vec3 fm=l*(1.-.45*sn),gz=mix(f*.86,l,.34*(1.-.5*sn))+vec3(.05,.035,.02)*sn;c=mix(fm,gz,gs*smoothstep(0.,.18,uX));}}}
 else c=near(2,p);
 c*=1.-uDim*.66*smoothstep(.38,1.,p.y/uR.y);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(41.7,289.1)))*45758.5)-.5)/255.;o=vec4(c,1.);}`;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

let gl,U={},ready=false,W=0,H=0,D=1,u=1,A=[],R=[],t=0,playing=false,film=false,last=0,seen=true,par=[0,0],parT=[0,0],hov=[0,0,0],hovT=[0,0,0],clock=0,skipF=0,slow=0,cnt=0,cap_='';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,x)=>a+(b-a)*x,span=(r,x=t)=>clamp((x-r[0])/(r[1]-r[0])),ss=x=>x*x*(3-2*x),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const tall=()=>W<H,fx=k=>(tall()?FX.tall:FX.wide)[k];
// a render filling the screen, k× closer than an exact fit, centred on its subject
function cover(k,z){const s=Math.max(W/1920,H/1080)*z;return[s,clamp(W/2-fx(k)*s,W-1920*s,0),clamp(H/2-FY[k]*s,H-1080*s,0)];}
// how far the camera must go before an opening is wider than the screen
function through(o){for(let z=1;z<60;z*=1.04){const w=o.hw*z,h=o.h*z,sp=o.round?w:0;if(w>W/2+30&&h/2>H/2+20){const y=H/2-(h/2-sp);if(y<=0||Math.hypot(W/2,y)<w-20)return z*1.9;}}return 60;}
// walk through an opening in a near plane (wall or render) towards a far render. q: 0 standing back, 1 inside
function portal(N0,op,far0,E,k,q){const o={cx:op.cx*N0[0]+N0[1],cy:(op.b-op.h/2)*N0[0]+N0[2],hw:op.hw*N0[0],h:op.h*N0[0],round:op.round},Z=through(o),z=1/(1-q*(1-1/Z)),m=(1-q)*(1-q)*z,cx=W/2+(o.cx-W/2)*m,cy=H/2+(o.cy-H/2)*m;
 const N=[N0[0]*z,cx+(N0[1]-o.cx)*z,cy+(N0[2]-o.cy)*z],Zr=E[0]/far0[0]/1.07,f=z<Zr?z:Zr*(1+.07*(1-Math.exp(-(z/Zr-1)/.07))),lk=ss(clamp((z/Zr-.75)/1.6));
 let s=far0[0]*f;const F=[fx(k),FY[k]],a=[cx+(far0[1]+F[0]*far0[0]-o.cx)*z,cy+(far0[2]+F[1]*far0[0]-o.cy)*z],b=[E[1]+F[0]*E[0],E[2]+F[1]*E[0]];
 const x0=Math.max(0,cx-o.hw*z),x1=Math.min(W,cx+o.hw*z),y0=Math.max(0,cy-o.h*z/2),y1=Math.min(H,cy+o.h*z/2);s=Math.max(s,(x1-x0)/1920,(y1-y0)/1080);
 let ox=lerp(a[0],b[0],lk)-F[0]*s,oy=lerp(a[1],b[1],lk)-F[1]*s;ox=clamp(ox,x1-1920*s,x0);oy=clamp(oy,y1-1080*s,y0);return{N,F:[s,ox,oy],z};}
const archOp=k=>({cx:A[k][0],b:A[k][1],hw:A[k][2],h:A[k][3],round:1});
const inOp=(N,op,k,E)=>{const s=Math.max(E[0]*.5,op.h*N[0]/1080*1.12),x=op.cx*N[0]+N[1],y=(op.b-op.h/2)*N[0]+N[2];return[s,x-fx(k)*s,y-FY[k]*s];};

function state(){ // everything the shader needs at film time t
 const I=[1,0,0],o={M:0,N:I,F:I,K:-1,X:0,B:0,ui:1,z:1};if(!film)return o;let r;
 const blur=(q)=>.16*Math.sin(Math.PI*clamp(q));
 if(t<T.in[1]){const q=io(span(T.in));r=portal(I,archOp(0),R[0],cover(0,1.07),0,q);Object.assign(o,{N:r.N,F:r.F,K:0,z:r.z,ui:1-ss(clamp(q*2.6))});}
 else if(t<T.p1[1]){const n=cover(0,1.07+.06*ss(span([T.in[1],T.p1[0]]))),q=io(span(T.p1)),E=cover(1,1.07);r=portal(n,PAINT,inOp(n,PAINT,1,E),E,1,q);Object.assign(o,{M:1,N:r.N,F:r.F,X:ss(span(T.burn)),B:blur(q),ui:0});}
 else if(t<T.p2[1]){const n=cover(1,1.07+.06*ss(span([T.p1[1],T.p2[0]]))),q=io(span(T.p2)),E=cover(2,1.07);r=portal(n,DOOR,inOp(n,DOOR,2,E),E,2,q);Object.assign(o,{M:2,N:r.N,F:r.F,X:ss(span(T.door)),B:blur(q),ui:0});}
 else if(t<T.out[0])Object.assign(o,{M:3,N:cover(2,1.07+.06*ss(span([T.p2[1],T.out[0]]))),ui:0});
 else{const q=1-io(span(T.out));r=portal(I,archOp(2),R[2],cover(2,1.13),2,q);Object.assign(o,{N:r.N,F:r.F,K:2,z:r.z,ui:1-ss(clamp(q*2.6))});}
 return o;}
const capAlpha=r=>ss(clamp((t-r[0])/.45))*ss(clamp((r[1]-t)/.35));

function measure(){const b=sec.getBoundingClientRect();W=b.width;H=b.height;const px=Math.max(W*H,1),mx=Math.min(devicePixelRatio||1,3);D=Math.min(mx,Math.sqrt((matchMedia('(pointer:coarse)').matches?3.4e6:6.2e6)/px))*(1-slow*.22);
 cv.width=Math.round(W*D);cv.height=Math.round(H*D);D=cv.width/W;const tr=wall.style.transform;wall.style.transform='none';
 KEYS.forEach((k,i)=>{const h=wall.querySelector(`[data-project="${k}"] .hole`).getBoundingClientRect(),x=h.left-b.left,y=h.top-b.top;A[i]=[x+h.width/2,y+h.height,h.width/2,h.height];const s=Math.max(h.height/1080,h.width/1920)*1.01;R[i]=[s,x+h.width/2-fx(i)*s,y-h.height*.005];});
 u=A[0][2]*2/(tall()?210:334);wall.style.transform=tr;}
function render(){if(!ready)return;const o=state(),g=gl;g.viewport(0,0,cv.width,cv.height);
 g.uniform2f(U.uR,W,H);g.uniform2f(U.uPar,...par);g.uniform1f(U.uD,D);g.uniform1f(U.uU,u);g.uniform1f(U.uX,o.X);g.uniform1f(U.uT,clock);g.uniform1f(U.uB,o.B);g.uniform1i(U.uM,o.M);g.uniform1i(U.uK,o.K);g.uniform3f(U.uN,...o.N);g.uniform3f(U.uF,...o.F);g.uniform3f(U.uH,...hov);g.uniform3fv(U['uI[0]'],R.flat());g.uniform4fv(U['uA[0]'],A.flat());
 let ca=0,ci=-1;if(film)[T.capA,T.capB,T.capC].forEach((r,i)=>{const a=capAlpha(r);if(a>ca){ca=a;ci=i;}});g.uniform1f(U.uDim,ca);g.drawArrays(g.TRIANGLES,0,3);
 wall.style.transform=film&&o.ui>0&&o.M===0?`matrix(${o.N[0]},0,0,${o.N[0]},${o.N[1]},${o.N[2]})`:'';wall.style.opacity=film?o.ui:'';wall.style.visibility=film&&o.ui<=0?'hidden':'';
 cap.style.opacity=ca;cap.style.visibility=ca>.02?'visible':'hidden';if(ci>=0&&cap_!==ci+lang()){cap_=ci+lang();const c=ENTR[lang()][ci];cap.firstElementChild.textContent=c[0];cap.lastElementChild.textContent=c[1];cap.dataset.project=KEYS[ci];cap.href='#p-'+KEYS[ci];}}
const lang=()=>root.lang==='ar'?'ar':'en';

function icon(){$('toggle').querySelector('path').setAttribute('d',playing?'M3 1h3.4v14H3zM9.6 1H13v14H9.6z':'M4 1l10 7-10 7z');$('toggle').setAttribute('aria-label',T_(playing?'Pause intro':'Resume intro'));}
const T_=s=>window.TR?TR(s):s;
function play(){if(!ready)return;scrollTo(0,0);film=playing=true;t=0;root.classList.add('film');icon();kick();}
function stop(){if(!film)return;film=playing=false;t=0;root.classList.remove('film');cap.style.opacity=0;kick();render();}
let raf=0;function kick(){if(!raf&&ready){last=performance.now();raf=requestAnimationFrame(tick);}}
function tick(n){raf=0;const dt=Math.min((n-last)/1000,.05),raw=n-last;last=n;if(document.hidden||(!seen&&!film)||document.querySelector('dialog[open]')){setTimeout(kick,400);return;}
 if(playing){t+=dt;if(t>=T.end){stop();}else if(raw<250&&++cnt&&(raw>34)&&++slowN>26&&slow<2){slow++;slowN=0;measure();}}
 let mv=0;for(let i=0;i<2;i++){const d=parT[i]-par[i];par[i]+=d*.07;mv+=Math.abs(d);}for(let i=0;i<3;i++){const d=hovT[i]-hov[i];hov[i]+=d*.12;mv+=Math.abs(d);}
 if(!calm.matches)clock+=dt;const idle=!playing&&mv<.004;if(!idle||(skipF=(skipF+1)%3)===0)render();if(!calm.matches||mv>.004||playing)raf=requestAnimationFrame(tick);}
let slowN=0;

async function boot(){
 gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return;
 const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 for(let i=0,n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(P,i).name;U[a]=gl.getUniformLocation(P,a);}
 const imgs=await Promise.all(['e/awj.webp','e/villa-03.webp','e/sara.webp','e/noise.webp'].map(async s=>{const i=new Image();i.src=s;await i.decode();return i;}));
 imgs.forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(i<3){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);}gl.uniform1i(U[['x0','x1','x2','xn'][i]],i);});
 if(document.fonts)await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1200))]);
 ready=true;measure();render();sec.classList.add('gl');
 if(!calm.matches&&!location.hash&&scrollY<10&&!document.querySelector('dialog[open]'))setTimeout(()=>{if(scrollY<10&&!film)play();},350);
 kick();}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();ready=false;sec.classList.remove('gl');});
let rs;const re=()=>{clearTimeout(rs);rs=setTimeout(()=>{if(ready){measure();render();}},60);};addEventListener('resize',re);addEventListener('langchange',()=>{icon();cap_='';if(!film){cap.firstElementChild.textContent='';cap.lastElementChild.textContent='';}if(ready){measure();render();}document.fonts?.ready.then(re);});
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)kick();else if(film)stop();}).observe(sec);
$('replay').onclick=()=>play();$('skip').onclick=()=>{stop();wall.querySelector('.mid').focus({preventScroll:true});};$('toggle').onclick=()=>{playing=!playing;icon();if(playing)kick();};
cap.addEventListener('click',()=>stop());calm.addEventListener('change',stop);
addEventListener('keydown',e=>{if(!film)return;if(e.key==='Escape')stop();else if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();$('toggle').click();}});
addEventListener('scroll',()=>{if(film&&scrollY>24)stop();},{passive:true});
if(matchMedia('(hover:hover)').matches){sec.addEventListener('pointermove',e=>{parT=[(e.clientX/W-.5)*-2,(e.clientY/H-.5)*-2];kick();});wall.querySelectorAll('.arch').forEach(a=>{const i=KEYS.indexOf(a.dataset.project);a.onmouseenter=()=>{hovT[i]=1;kick();};a.onmouseleave=()=>hovT[i]=0;});}
self.entrance={seek(x){film=true;playing=false;t=x;root.classList.add('film');measure();render();},stop,play,get t(){return t}};
boot().catch(e=>{console.error(e);ready=false;});
})();
