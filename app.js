'use strict';
function thumb(f){return f.replace('r/','r/t/');}
function mid(f){return f.replace('r/','r/m/');}
// responsive sources: every render ships as 720 / 1280 / 1920 px, schedule pages as 480 / 900 / 1241 px
function srcset(s){return s.tg?`${thumb(s.f)} 480w, ${mid(s.f)} 900w, ${s.f} 1241w`:`${thumb(s.f)} 720w, ${mid(s.f)} 1280w, ${s.f} 1920w`;}
const TECHLABEL={drawings:'Plans & layouts',details:'Details & elevations',concept:'Concept & mood boards',materials:'Materials & finishes',furniture:'Furniture schedule'};
const dims=s=>s.tg?'width="1241" height="1755"':'width="1920" height="1080"';
const $=id=>document.getElementById(id), keys=Object.keys(PROJ), pad=n=>String(n).padStart(2,'0');
const coverFile={'villa-01':'r/v1-24.jpg','villa-02':'r/v2-44.jpg','villa-03':'r/v3-59.jpg',sewing:'r/sew-04.jpg',awj:'r/awj-13.jpg',sara:'r/sara-01.jpg'};
const cover=Object.fromEntries(Object.entries(coverFile).map(([k,f])=>[k,SCENES.findIndex(s=>s.f===f)]));
const TOTAL=()=>pad(keys.length);
const group=k=>k.startsWith('villa-')?'residential':'commercial';
const label=k=>TR(k.startsWith('villa-')?`Villa ${PROJ[k].n}`:PROJ[k].label);
// only original high-resolution renders are shown; hidden (low-res) and technical sheets stay out of galleries
const images=k=>SCENES.map((s,i)=>({...s,i})).filter(s=>s.pj===k&&!s.hide&&!s.tg);
const docs=k=>SCENES.map((s,i)=>({...s,i})).filter(s=>s.pj===k&&s.tg);
const showAll={};
const shown=k=>{const L=images(k);return showAll[k]||!L.some(s=>s.ft)?L:L.filter(s=>s.ft);};
function galleryHTML(k){const all=images(k),L=shown(k),rooms=[...new Set(L.map(s=>s.rm))];let n=0;
  return rooms.map(r=>{const R=L.filter(s=>s.rm===r);return `<section class="room" aria-label="${TR(r)}"><h3 class="room-h">${TR(r)}<span>${pad(R.length)}</span></h3><div class="gallery">${R.map((s,j)=>`<button data-image="${s.i}" aria-label="${TR(r)} ${j+1}/${R.length}"><img src="${mid(s.f)}" srcset="${srcset(s)}" sizes="${j===0?'(max-width:760px) 92vw, 58vw':'(max-width:760px) 45vw, 29vw'}" loading="${n++<2?'eager':'lazy'}" decoding="async" alt="${label(k)} — ${TR(r)}" ${dims(s)}><span aria-hidden="true">↗</span></button>`).join('')}</div></section>`;}).join('')
   +(L.length<all.length?`<button class="outline show-all" data-show-all="${k}">${LANG==='ar'?`كل الصور (${all.length})`:`Show all ${all.length} images`} <span aria-hidden="true">+</span></button>`:'');}
let filter='all';
function renderProjects(){const list=keys.filter(k=>filter==='all'||group(k)===filter);$('result-count').textContent=LANG==='ar'?`${list.length} مشاريع`:`${pad(list.length)} PROJECTS`;$('projects').innerHTML=list.map(k=>{const p=PROJ[k];return `<a class="project-card" href="#p-${k}" data-project="${k}"><div class="project-image"><img src="${thumb(SCENES[cover[k]].f)}" srcset="${srcset(SCENES[cover[k]])}" sizes="(max-width:760px) 92vw, (max-width:1100px) 46vw, 31vw" width="1920" height="1080" loading="lazy" decoding="async" alt="${label(k)}"></div><div class="project-info"><div><h3>${label(k)} <span class="project-style">— ${TR(p.sub)}</span></h3><p>${TR(group(k)==='residential'?'Residential':'Commercial')} · ${k==='sara'?'2025':'2026'}</p></div><span class="arrow" aria-hidden="true">↗</span></div></a>`}).join('');}
renderProjects();
const detail=$('detail'),viewer=$('viewer');let currentProject=null,viewerList=[],viewerIndex=0,isTour=false,timer=null,fromHash=false,thumbGroup='';
function showProject(k,updateHash=true){if(!PROJ[k])return;currentProject=k;const p=PROJ[k],imgs=images(k),idx=keys.indexOf(k),prev=keys[(idx+keys.length-1)%keys.length],next=keys[(idx+1)%keys.length];$('detail-type').textContent=`${TR('PROJECT')} ${p.n} / ${TOTAL()}`;$('detail-content').innerHTML=`<div class="detail-grid"><div class="detail-info">${LANG==='ar'?PROJ_AR[k]:p.html}<button class="primary" data-project-tour="${k}">${LANG==='ar'?`عرض الصور (${imgs.length})`:`View ${imgs.length} images`} <span>▷</span></button><div class="next-projects"><button data-project="${prev}"><span class="nav-ar">←</span> ${label(prev)}</button><button data-project="${next}">${label(next)} <span class="nav-ar">→</span></button></div></div><div class="rooms" aria-label="${TR('Project gallery by room')}">${galleryHTML(k)}</div></div>${techPackage(k)}`;$('detail-content').querySelector('h2').id='detail-title';if(!detail.open){detail.showModal();focusQuiet(detail);}detail.scrollTop=0;if(updateHash&&location.hash!==`#p-${k}`){history.pushState(null,'',`#p-${k}`);}}
function showBio(){currentProject=null;$('detail-type').textContent=TR('ABOUT THE DESIGNER');$('detail-content').innerHTML=LANG==='ar'?ABOUT_AR:ABOUT;$('detail-content').querySelector('h1').id='detail-title';if(!detail.open){detail.showModal();focusQuiet(detail);}detail.scrollTop=0;}
function closeDetail(updateHash=true){if(detail.open)detail.close();if(updateHash&&location.hash.startsWith('#p-'))history.replaceState(null,'',scrollY<innerHeight/2?location.pathname+location.search:'#work');currentProject=null;}
function stop(){if(timer){clearInterval(timer);timer=null;}$('autoplay').textContent='▷ '+TR('Play');$('autoplay').setAttribute('aria-pressed','false');}
function start(){if(timer){stop();return;}$('autoplay').textContent='Ⅱ '+TR('Pause');$('autoplay').setAttribute('aria-pressed','true');timer=setInterval(()=>{if(viewerIndex===viewerList.length-1){stop();return;}step(1,false);},3500);}
function openViewer(i,tour=false,projectOnly=false){stop();isTour=tour;viewerList=SCENES[i].tg?docs(SCENES[i].pj).filter(x=>x.tg===SCENES[i].tg).map(s=>s.i):shown(SCENES[i].pj).map(s=>s.i);viewerIndex=viewerList.indexOf(i);if(viewerIndex<0)viewerIndex=0;thumbGroup='';$('viewer-mode').textContent=TR(tour?'VISUAL TOUR · ORIGINAL RENDERS':'PROJECT GALLERY');$('view-project').classList.toggle('hidden',!tour);if(!viewer.open){viewer.showModal();focusQuiet(viewer);}showFrame();}
function showFrame(){const i=viewerList[viewerIndex],s=SCENES[i],p=PROJ[s.pj];$('viewer-image').srcset=srcset(s);$('viewer-image').sizes='100vw';$('viewer-image').src=s.f;$('viewer-image').alt=s.tg?`${label(s.pj)} — ${TR('Furniture schedule')} ${viewerIndex+1}`:`${label(s.pj)} — ${TR(s.rm)}`;$('viewer-title').textContent=s.tg?`${label(s.pj)} · ${TR(TECHLABEL[s.tg])}`:`${label(s.pj)} · ${TR(s.rm)}`;$('view-count').textContent=`${pad(viewerIndex+1)} / ${pad(viewerList.length)}`;$('view-progress').style.width=`${(viewerIndex+1)/viewerList.length*100}%`;
const tk=viewerList.join(',');if(thumbGroup!==tk){thumbGroup=tk;$('thumbnails').innerHTML=viewerList.map(i=>SCENES[i]).map((x,n)=>`<button data-thumb="${viewerList[n]}" aria-label="${n+1}" aria-pressed="false"><img src="${thumb(x.f)}" loading="lazy" alt=""></button>`).join('');}
[...$('thumbnails').children].forEach(b=>{const active=+b.dataset.thumb===i;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));if(active){const strip=$('thumbnails');strip.scrollLeft=b.offsetLeft-strip.offsetLeft-strip.clientWidth/2+b.clientWidth/2;}});const next=viewerList[viewerIndex+1];if(next!==undefined){const img=new Image();img.srcset=srcset(SCENES[next]);img.sizes='100vw';}}
function step(d,manual=true){if(manual)stop();viewerIndex=(viewerIndex+d+viewerList.length)%viewerList.length;showFrame();}
function closeViewer(){stop();if(viewer.open)viewer.close();}
$('view-prev').onclick=()=>step(-1);$('view-next').onclick=()=>step(1);$('autoplay').onclick=start;$('view-project').onclick=()=>{const k=SCENES[viewerList[viewerIndex]].pj;closeViewer();showProject(k);};
$('bio-open').onclick=showBio;
$('menu').onclick=()=>{const open=$('nav').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open));};
$('nav').addEventListener('click',()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false');});
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;if(d.filter){filter=d.filter;[...$('filters').children].forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});renderProjects();}else if(d.project){e.preventDefault();showProject(d.project);}else if(d.showAll){showAll[d.showAll]=true;const box=b.closest('.rooms');box.innerHTML=galleryHTML(d.showAll);}else if(d.projectTour)openViewer(images(d.projectTour)[0].i,true,true);else if(d.image!==undefined)openViewer(+d.image);else if(d.thumb!==undefined){stop();viewerIndex=viewerList.indexOf(+d.thumb);showFrame();}else if(d.close==='viewer')closeViewer();else if(d.close==='detail')closeDetail();else if(d.go){closeDetail(false);location.hash=d.go==='projects'?'work':d.go;}});
viewer.addEventListener('cancel',e=>{e.preventDefault();closeViewer();});detail.addEventListener('cancel',e=>{e.preventDefault();closeDetail();});viewer.addEventListener('close',stop);
document.addEventListener('keydown',e=>{if(viewer.open&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step((e.key==='ArrowLeft'?-1:1)*(LANG==='ar'?-1:1));}});
let touchX=null;$('viewer-stage').addEventListener('touchstart',e=>touchX=e.changedTouches[0].clientX,{passive:true});$('viewer-stage').addEventListener('touchend',e=>{if(touchX===null)return;const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)step((dx>0?-1:1)*(LANG==='ar'?-1:1));touchX=null;},{passive:true});
function route(){const h=location.hash;if(h.startsWith('#p-')&&PROJ[h.slice(3)]){closeViewer();showProject(h.slice(3),false);}else if(detail.open&&currentProject){closeDetail(false);}}
window.addEventListener('hashchange',route);window.addEventListener('popstate',route);route();

const rooms=[{src:'r/v1-24.jpg',alt:'Villa 01 majlis'},{src:'r/v1-21.jpg',alt:'Villa 01 dining room'},{src:'r/v1-02.jpg',alt:'Villa 01 master suite'}];
for(const b of document.querySelectorAll('[data-room]'))b.addEventListener('click',()=>{const room=rooms[+b.dataset.room];const img=$('room-image');img.srcset=`${thumb(room.src)} 720w, ${mid(room.src)} 1280w, ${room.src} 1920w`;img.src=mid(room.src);img.alt=TR(room.alt);document.querySelectorAll('[data-room]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.55},{opacity:1}],{duration:360,easing:'cubic-bezier(.2,.7,.2,1)'});});

// ---- technical package: drawings, boards and schedules tagged in data.js (tg), previewed in the viewer ----
function techPackage(k){
  const D=docs(k); if(!D.length) return ''; const files=(typeof DOCS!=='undefined'&&DOCS[k])||{};
  const groups=Object.keys(TECHLABEL).filter(g=>D.some(s=>s.tg===g));
  return `<section class="tech" aria-labelledby="tech-${k}"><h3 id="tech-${k}">${TR('Technical package')}</h3><p>${TR('From concept to construction: the drawings, boards and schedules behind the renders.')}</p>${groups.map(g=>{const L=D.filter(s=>s.tg===g);return `<div class="tech-group"><div class="tech-head"><h4>${TR(TECHLABEL[g])} <span>${pad(L.length)}</span></h4>${files[g]?`<a class="doc-file" href="${files[g]}" download><span>PDF</span>${TR('Download')}</a>`:''}</div><div class="tech-grid${g==='furniture'?' pages':''}">${L.map((s,n)=>`<button class="doc-img" data-image="${s.i}" aria-label="${TR(TECHLABEL[g])} ${n+1}/${L.length}"><img src="${thumb(s.f)}" srcset="${srcset(s)}" sizes="(max-width:760px) 45vw, 220px" loading="lazy" decoding="async" alt="${label(k)} — ${TR(TECHLABEL[g])} ${n+1}" ${dims(s)}></button>`).join('')}</div></div>`;}).join('')}</section>`;
}
// ---- light reveal on scroll (CSS transitions only) ----
document.documentElement.classList.remove('no-js');
(function(){const els=document.querySelectorAll('[data-reveal]');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(e=>e.classList.add('in'));return;}
document.documentElement.classList.add('reveal-ready');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});els.forEach(e=>io.observe(e));})();

function focusQuiet(d){const t=d.querySelector('.detail-content,.viewer-stage');if(t){t.tabIndex=-1;t.focus({preventScroll:true});}}

// ---- language and header ----
addEventListener('langchange',()=>{renderProjects();stop();if(viewer.open)showFrame();if(detail.open){if(currentProject)showProject(currentProject,false);else showBio();}});
(function(){const h=document.querySelector('.header'),e=document.getElementById('entrance'),f=()=>h.classList.toggle('clear',scrollY<e.offsetHeight-90&&!$('nav').classList.contains('open'));addEventListener('scroll',f,{passive:true});$('menu').addEventListener('click',f);$('nav').addEventListener('click',f);f();})();
