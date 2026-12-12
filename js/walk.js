// 3D walkthrough for one baked room.
// cfg = { model: 'models/<id>.glb', modelLow?: 'models/<id>-low.glb', baked: true,
//         stops: [{ p:[x,y,z], l:[x,y,z], t:'Title', c:'Caption' }, ...] }
// Baked models carry their lighting in the textures, so they are drawn unlit: cheap on weak devices.
import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/meshopt_decoder.module.js';

const isMobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const weak = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 3;

export async function startWalk({ canvas, cfg, ui }) {
  let tier = weak ? 'low' : 'high', dirty = true;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier === 'high', powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const setDpr = () => renderer.setPixelRatio(tier === 'high' ? Math.min(devicePixelRatio, 2) : Math.min(devicePixelRatio, 1) * (isMobile ? .85 : 1));
  setDpr();
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#150e0b');
  const camera = new THREE.PerspectiveCamera(isMobile ? 72 : 60, 1, .05, 200);
  if (!cfg.baked) { scene.add(new THREE.HemisphereLight('#fff3e2', '#6b4a3a', 1.1)); const d = new THREE.DirectionalLight('#ffe1b8', 1.6); d.position.set(5, 6, 3); scene.add(d); }

  // load (lighter file on weak devices when provided)
  ui.load.style.display = 'grid';
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const url = tier === 'low' && cfg.modelLow ? cfg.modelLow : cfg.model;
  const gltf = await loader.loadAsync(url, e => { if (e.total) ui.load.textContent = `Loading the room… ${Math.round(e.loaded / e.total * 100)}%`; });
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    if (cfg.baked) {
      const src = o.material; const mats = Array.isArray(src) ? src : [src];
      const out = mats.map(m => new THREE.MeshBasicMaterial({ map: m.map || null, color: m.map ? 0xffffff : (m.color || 0xffffff), transparent: m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest }));
      o.material = Array.isArray(src) ? out : out[0]; mats.forEach(m => m.dispose());
    }
  });
  scene.add(gltf.scene);
  ui.load.style.display = 'none';

  // tour path through the stops
  const stops = cfg.stops;
  const P = stops.map(s => new THREE.Vector3(...s.p)), L = stops.map(s => new THREE.Vector3(...s.l));
  const cp = stops.length > 1 ? new THREE.CatmullRomCurve3(P, false, 'centripetal') : null;
  const cl = stops.length > 1 ? new THREE.CatmullRomCurve3(L, false, 'centripetal') : null;
  const at = (u, outP, outL) => { if (!cp) { outP.copy(P[0]); outL.copy(L[0]); return; } cp.getPointAt(u, outP); cl.getPointAt(u, outL); };
  let stop = 0, u = 0, uTarget = 0;
  const show = () => { const s = stops[stop]; ui.cap.innerHTML = `<small>${String(stop + 1).padStart(2, '0')}/${String(stops.length).padStart(2, '0')}</small>${s.t}${s.c ? ' — ' + s.c : ''}`; };
  const goTo = i => { stop = (i + stops.length) % stops.length; uTarget = stops.length > 1 ? stop / (stops.length - 1) : 0; show(); dirty = true; };
  ui.prev.onclick = () => goTo(stop - 1); ui.next.onclick = () => goTo(stop + 1);
  const onKey = e => { if (e.key === 'ArrowRight') goTo(stop + 1); if (e.key === 'ArrowLeft') goTo(stop - 1); };
  addEventListener('keydown', onKey);
  show();

  // drag to look around
  let yaw = 0, pitch = 0, drag = false, lx = 0, ly = 0, lastTouch = 0;
  const down = e => { drag = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); ui.hint.style.opacity = 0; };
  const move = e => { if (!drag) return; yaw -= (e.clientX - lx) * .0045; pitch = THREE.MathUtils.clamp(pitch - (e.clientY - ly) * .0032, -.7, .7); lx = e.clientX; ly = e.clientY; lastTouch = performance.now(); dirty = true; };
  const up = () => { drag = false; };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); addEventListener('pointerup', up);

  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); dirty = true; };
  addEventListener('resize', resize); resize();

  // render only when something moves; drop quality if the device struggles
  let raf = 0, frames = 0, t0 = performance.now(), slow = 0;
  const p = new THREE.Vector3(), l = new THREE.Vector3(), d = new THREE.Vector3();
  const frame = now => {
    const moving = Math.abs(uTarget - u) > 1e-4 || drag || Math.abs(yaw) > 1e-4 || Math.abs(pitch) > 1e-4;
    u += (uTarget - u) * .06;
    if (!drag && now - lastTouch > 2500) { yaw *= .95; pitch *= .95; }
    if (moving || dirty) {
      at(THREE.MathUtils.clamp(u, 0, 1), p, l);
      d.copy(l).sub(p).normalize();
      const y = Math.atan2(d.x, -d.z) + yaw, pt = Math.asin(THREE.MathUtils.clamp(d.y, -1, 1)) + pitch;
      camera.position.copy(p);
      camera.lookAt(p.x + Math.sin(y) * Math.cos(pt), p.y + Math.sin(pt), p.z - Math.cos(y) * Math.cos(pt));
      renderer.render(scene, camera); dirty = false; frames++;
    }
    if (now - t0 > 1500) { const fps = frames / ((now - t0) / 1000); if (moving && fps < 30 && tier === 'high') { if (++slow >= 2) { tier = 'low'; setDpr(); resize(); } } else slow = 0; frames = 0; t0 = now; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    dispose() {
      cancelAnimationFrame(raf);
      removeEventListener('keydown', onKey); removeEventListener('resize', resize); removeEventListener('pointerup', up);
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move);
      scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.map?.dispose(); m.dispose(); }); } });
      renderer.dispose();
    }
  };
}
