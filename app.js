const thumb=f=>f.replace('r/','r/t/'), mid=f=>f.replace('r/','r/m/');
'use strict';
const $=id=>document.getElementById(id), keys=Object.keys(PROJ), pad=n=>String(n).padStart(2,'0');
const cover={"villa-01":25,"villa-02":84,"villa-03":105,"chalet":143,"sewing":148,"awj":158,"sara":183};
const group=k=>keys.indexOf(k)<4?'residential':'commercial';
const label=k=>k.startsWith('villa-')?`Villa ${PROJ[k].n}`:PROJ[k].label;
const images=k=>SCENES.map((s,i)=>({...s,i})).filter(s=>s.pj===k);
let filter='all';
function renderProjects(){const list=keys.filter(k=>filter==='all'||group(k)===filter);$('result-count').textContent=`${pad(list.length)} PROJECTS`;$('projects').innerHTML=list.map(k=>{const p=PROJ[k];return `<a class="project-card" href="#p-${k}" data-project="${k}"><div class="project-image"><img src="${thumb(SCENES[cover[k]].f)}" loading="lazy" decoding="async" alt="${label(k)} interior design"></div><div class="project-info"><div><h3>${label(k)} <span class="project-style">— ${p.sub}</span></h3><p>${group(k)==='residential'?'Residential':'Commercial'} · ${k==='sara'?'2025':'2026'}</p></div><span class="arrow" aria-hidden="true">↗</span></div></a>`}).join('');}
renderProjects();
const detail=$('detail'),viewer=$('viewer');let currentProject=null,viewerList=[],viewerIndex=0,isTour=false,timer=null,fromHash=false,thumbGroup='';
function showProject(k,updateHash=true){if(!PROJ[k])return;currentProject=k;const p=PROJ[k],imgs=images(k),idx=keys.indexOf(k),prev=keys[(idx+keys.length-1)%keys.length],next=keys[(idx+1)%keys.length];$('detail-type').textContent=`PROJECT ${p.n} / 07`;$('detail-content').innerHTML=`<div class="detail-grid"><div class="detail-info">${p.html}<button class="primary" data-project-tour="${k}">Explore ${imgs.length} images <span>▷</span></button><div class="next-projects"><button data-project="${prev}">← ${label(prev)}</button><button data-project="${next}">${label(next)} →</button></div></div><div class="gallery" aria-label="Project gallery">${imgs.map((s,i)=>`<button data-image="${s.i}" aria-label="Open image ${i+1} of ${imgs.length}"><img src="${mid(s.f)}" loading="${i===0?'eager':'lazy'}" decoding="async" alt="${label(k)} — visualization ${i+1}" width="1100" height="${Math.round(1100/s.a)}"><span aria-hidden="true">↗</span></button>`).join('')}</div></div>${techPackage(k)}`;$('detail-content').querySelector('h2').id='detail-title';if(!detail.open){detail.showModal();focusQuiet(detail);}detail.scrollTop=0;if(updateHash&&location.hash!==`#p-${k}`){history.pushState(null,'',`#p-${k}`);}}
function showBio(){currentProject=null;$('detail-type').textContent='ABOUT THE DESIGNER';$('detail-content').innerHTML=ABOUT;$('detail-content').querySelector('h1').id='detail-title';if(!detail.open){detail.showModal();focusQuiet(detail);}detail.scrollTop=0;}
function closeDetail(updateHash=true){if(detail.open)detail.close();if(updateHash&&location.hash.startsWith('#p-'))history.replaceState(null,'','#work');currentProject=null;}
function stop(){if(timer){clearInterval(timer);timer=null;}$('autoplay').textContent='▷ Play';$('autoplay').setAttribute('aria-pressed','false');}
function start(){if(timer){stop();return;}$('autoplay').textContent='Ⅱ Pause';$('autoplay').setAttribute('aria-pressed','true');timer=setInterval(()=>{if(viewerIndex===viewerList.length-1){stop();return;}step(1,false);},3500);}
function openViewer(i,tour=false,projectOnly=false){stop();isTour=tour;viewerList=tour&&!projectOnly?SCENES.map((s,i)=>i):images(SCENES[i].pj).map(s=>s.i);viewerIndex=viewerList.indexOf(i);if(viewerIndex<0)viewerIndex=0;thumbGroup='';$('viewer-mode').textContent=tour?'VISUAL TOUR · ORIGINAL RENDERS':'PROJECT GALLERY';$('view-project').classList.toggle('hidden',!tour);if(!viewer.open){viewer.showModal();focusQuiet(viewer);}showFrame();}
function showFrame(){const i=viewerList[viewerIndex],s=SCENES[i],p=PROJ[s.pj];$('viewer-image').src=s.f;$('viewer-image').alt=`${label(s.pj)} — visualization ${images(s.pj).findIndex(x=>x.i===i)+1}`;$('viewer-title').textContent=`${label(s.pj)} · ${p.sub}`;$('view-count').textContent=`${pad(viewerIndex+1)} / ${pad(viewerList.length)}${isTour?' · '+pad(keys.indexOf(s.pj)+1)+' / 07 PROJECTS':''}`;$('view-progress').style.width=`${(viewerIndex+1)/viewerList.length*100}%`;
if(thumbGroup!==s.pj){thumbGroup=s.pj;$('thumbnails').innerHTML=images(s.pj).map((x,n)=>`<button data-thumb="${x.i}" aria-label="View image ${n+1}" aria-pressed="false"><img src="${thumb(x.f)}" loading="lazy" alt=""></button>`).join('');}
[...$('thumbnails').children].forEach(b=>{const active=+b.dataset.thumb===i;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));if(active){const strip=$('thumbnails');strip.scrollLeft=b.offsetLeft-strip.offsetLeft-strip.clientWidth/2+b.clientWidth/2;}});const next=viewerList[viewerIndex+1];if(next!==undefined){const img=new Image();img.src=SCENES[next].f;}}
function step(d,manual=true){if(manual)stop();viewerIndex=(viewerIndex+d+viewerList.length)%viewerList.length;showFrame();}
function closeViewer(){stop();if(viewer.open)viewer.close();}
$('view-prev').onclick=()=>step(-1);$('view-next').onclick=()=>step(1);$('autoplay').onclick=start;$('view-project').onclick=()=>{const k=SCENES[viewerList[viewerIndex]].pj;closeViewer();showProject(k);};
$('bio-open').onclick=showBio;
$('menu').onclick=()=>{const open=$('nav').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open));$('menu').querySelector('span').textContent=open?'−':'+';};
$('nav').addEventListener('click',()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false');$('menu').querySelector('span').textContent='+';});
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;if(d.filter){filter=d.filter;[...$('filters').children].forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});renderProjects();}else if(d.project){e.preventDefault();showProject(d.project);}else if(d.tour!==undefined)openViewer(+d.tour,true);else if(d.projectTour)openViewer(images(d.projectTour)[0].i,true,true);else if(d.image!==undefined)openViewer(+d.image);else if(d.thumb!==undefined){stop();viewerIndex=viewerList.indexOf(+d.thumb);showFrame();}else if(d.close==='viewer')closeViewer();else if(d.close==='detail')closeDetail();else if(d.go){closeDetail(false);location.hash=d.go==='projects'?'work':d.go;}});
viewer.addEventListener('cancel',e=>{e.preventDefault();closeViewer();});detail.addEventListener('cancel',e=>{e.preventDefault();closeDetail();});viewer.addEventListener('close',stop);
document.addEventListener('keydown',e=>{if(viewer.open&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
let touchX=null;$('viewer-stage').addEventListener('touchstart',e=>touchX=e.changedTouches[0].clientX,{passive:true});$('viewer-stage').addEventListener('touchend',e=>{if(touchX===null)return;const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)step(dx>0?-1:1);touchX=null;},{passive:true});
function route(){const h=location.hash;if(h.startsWith('#p-')&&PROJ[h.slice(3)]){closeViewer();showProject(h.slice(3),false);}else if(detail.open&&currentProject){closeDetail(false);}}
window.addEventListener('hashchange',route);window.addEventListener('popstate',route);route();

const rooms=[{src:'r/v1-24.jpg',alt:'Villa 01 living room'},{src:'r/v1-23.jpg',alt:'Villa 01 dining room'},{src:'r/v1-03.jpg',alt:'Villa 01 bedroom'}];
for(const b of document.querySelectorAll('[data-room]'))b.addEventListener('click',()=>{const room=rooms[+b.dataset.room];const img=$('room-image');img.src=room.src;img.alt=room.alt;document.querySelectorAll('[data-room]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.55},{opacity:1}],{duration:360,easing:'cubic-bezier(.2,.7,.2,1)'});});

// ---- technical package: appears on a project once DOCS[project] has files (see data.js) ----
function techPackage(k){
  const d=(typeof DOCS!=='undefined'&&DOCS[k])||{}; const groups=[['drawings','Working drawings'],['sections','Sections & elevations'],['boq','Bills of quantities'],['materials','Materials & finishes'],['furniture','Furniture schedule']];
  const filled=groups.filter(([key])=>Array.isArray(d[key])&&d[key].length); if(!filled.length) return '';
  const item=f=>/\.pdf$/i.test(f.src)?`<a class="doc-file" href="${f.src}" target="_blank" rel="noopener"><span>PDF</span>${f.t}</a>`:`<a class="doc-img" href="${f.src}" target="_blank" rel="noopener"><img src="${f.src}" loading="lazy" alt="${f.t}"><small>${f.t}</small></a>`;
  return `<section class="tech" aria-labelledby="tech-${k}"><h3 id="tech-${k}">Technical package</h3><p>From concept to construction: the drawings, quantities and materials behind the renders.</p>${filled.map(([key,label])=>`<div class="tech-group"><h4>${label}</h4><div class="tech-grid">${d[key].map(item).join('')}</div></div>`).join('')}</section>`;
}
// ---- light reveal on scroll (CSS transitions only) ----
document.documentElement.classList.remove('no-js');
(function(){const els=document.querySelectorAll('[data-reveal]');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(e=>e.classList.add('in'));return;}
document.documentElement.classList.add('reveal-ready');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});els.forEach(e=>io.observe(e));})();

function focusQuiet(d){const t=d.querySelector('.detail-content,.viewer-stage');if(t){t.tabIndex=-1;t.focus({preventScroll:true});}}
