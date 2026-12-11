// sandbox/arena_sandbox.js — page controller for sandbox/arena.html (SANDBOX ONLY)
// Shows the game's current arena (PURANA, built with js/desk.js exactly like main.js does) and the new
// realistic classroom (NAYA, sandbox/arena_classroom.js) with the same camera and the same two pens,
// so the two can be compared on a phone. Imports from js/ are read-only: nothing in the game changes.

import * as THREE from 'three';
import { createDeskMesh } from '../js/desk.js';
import { PEN_CONFIGS, createPenMesh } from '../js/pens.js';
import { buildRealisticClassroom, DESK_W, DESK_L } from './arena_classroom.js';
import { createPhotoPass } from './arena_post.js';

const stage = document.getElementById('stage');
const info = document.getElementById('sb-info');

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(66, window.innerWidth / window.innerHeight, 0.05, 30);

// ---- the two pens, placed like a round start (player near, opponent far), same on both arenas
function makePens() {
  const g = new THREE.Group();
  const p = PEN_CONFIGS.reynolds045 || Object.values(PEN_CONFIGS)[0];
  const o = PEN_CONFIGS.trimax || Object.values(PEN_CONFIGS)[1];
  const a = createPenMesh(p); a.position.set(0.05, p.radius, 0.40); a.rotation.y = Math.PI / 2; g.add(a);
  const b = createPenMesh(o); b.position.set(-0.04, o.radius, -0.40); b.rotation.y = Math.PI / 2; g.add(b);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// ---- PURANA: copy of main.js scene setup (lights + createDeskMesh)
function buildOld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd8ceb4);
  scene.fog = new THREE.FogExp2(0xe4dac2, 0.045);
  scene.add(new THREE.AmbientLight(0xfff3dc, 1.25));
  scene.add(new THREE.HemisphereLight(0xfff8eb, 0x6e583f, 0.40));
  const l = new THREE.DirectionalLight(0xfff1d6, 2.60);
  l.position.set(-1.6, 2.2, 0.2); l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048);
  Object.assign(l.shadow.camera, { near: 0.5, far: 5, left: -1.5, right: 1.5, top: 2.0, bottom: -2.0 });
  l.shadow.bias = -0.0004;
  scene.add(l);
  scene.add(createDeskMesh(0.70, 1.00, 0.030));
  scene.add(makePens());
  return { scene, exposure: 1.08, update() {} };
}

// ---- NAYA
const arenas = {};
function buildNew(quality) {
  const scene = new THREE.Scene();
  const t0 = performance.now();
  const c = buildRealisticClassroom(renderer, { quality });
  scene.add(c.root);
  scene.add(makePens());
  scene.environment = c.environment;
  scene.background = c.background;
  scene.fog = c.fog;
  return { scene, exposure: 1.45, update: c.update, setSun: c.setSun, buildMs: Math.round(performance.now() - t0) };
}

const state = { which: 'new', cam: 'pro', quality: 'high', sun: true };
arenas.old = buildOld();
arenas.new = buildNew(state.quality);

// ---- camera: 'game' = exactly the game's framing (main.js updateCameraView); 'orbit' = slow look-around
let orbitT = 0;
function placeCamera(dt) {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;
  if (state.cam === 'free') { camera.updateProjectionMatrix(); return; } // set from devtools for checks
  if (state.cam === 'pro') {
    // proposed game camera (like the reference image): lower and flatter, the desk fills the bottom of
    // the screen and the class + blackboard are visible behind it
    if (aspect <= 0.75) { camera.fov = 60; camera.position.set(0, 0.74, 1.22); camera.lookAt(0, 0.0, -0.62); }
    else { camera.fov = 52; camera.position.set(0, 0.6, 1.0); camera.lookAt(0, 0.02, -0.7); }
  } else if (state.cam === 'game') {
    if (aspect >= 1.2) { camera.fov = 55; camera.position.set(0, 0.90, 1.05); camera.lookAt(0, 0.08, -0.16); }
    else if (aspect <= 0.75) { camera.fov = 66; camera.position.set(0, 1.05, 0.94); camera.lookAt(0, 0.10, -0.18); }
    else { camera.fov = 60; camera.position.set(0, 0.95, 1.02); camera.lookAt(0, 0.08, -0.18); }
  } else if (state.cam === 'photo') {
    // same spot as the reference photo: back of the room, eye height, looking at the board
    camera.fov = aspect < 1 ? 72 : 55;
    camera.position.set(0.25, 0.55, 2.75);
    camera.lookAt(0.1, 0.35, -4.4);
  } else {
    orbitT += dt * 0.12;
    const r = 1.75;
    camera.fov = 60;
    camera.position.set(Math.sin(orbitT) * r, 0.75, Math.cos(orbitT) * r);
    camera.lookAt(0, 0, 0);
  }
  camera.updateProjectionMatrix();
}

// ---- buttons (≥48px, tap only)
const btn = (id) => document.getElementById(id);
function refreshButtons() {
  btn('sb-new').setAttribute('aria-pressed', String(state.which === 'new'));
  btn('sb-old').setAttribute('aria-pressed', String(state.which === 'old'));
  btn('sb-cam').textContent = 'CAMERA: ' + ({ pro: 'NAYA GAME', game: 'GAME', photo: 'PHOTO', orbit: 'GHOOMO' }[state.cam] || 'FREE');
  btn('sb-q').textContent = 'QUALITY: ' + (state.quality === 'high' ? 'HIGH' : 'LOW');
  btn('sb-sun').textContent = 'DHOOP: ' + (state.sun ? 'ON' : 'OFF');
  const off = state.which === 'old';
  btn('sb-q').disabled = off; btn('sb-sun').disabled = off;
  btn('sb-q').style.opacity = btn('sb-sun').style.opacity = off ? 0.4 : 1;
}
btn('sb-new').addEventListener('click', () => { state.which = 'new'; refreshButtons(); });
btn('sb-old').addEventListener('click', () => { state.which = 'old'; refreshButtons(); });
btn('sb-cam').addEventListener('click', () => { state.cam = { pro: 'game', game: 'photo', photo: 'orbit', orbit: 'pro' }[state.cam] || 'pro'; refreshButtons(); });
btn('sb-q').addEventListener('click', () => {
  state.quality = state.quality === 'high' ? 'low' : 'high';
  disposeScene(arenas.new.scene);
  arenas.new = buildNew(state.quality);
  arenas.new.setSun(state.sun);
  renderer.setPixelRatio(state.quality === 'high' ? Math.min(window.devicePixelRatio, 2) : Math.min(window.devicePixelRatio, 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight);
  refreshButtons();
});
btn('sb-sun').addEventListener('click', () => { state.sun = !state.sun; arenas.new.setSun(state.sun); refreshButtons(); });
refreshButtons();

function disposeScene(scene) {
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of mats) { for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } m.dispose(); }
  });
  if (scene.environment) scene.environment.dispose();
}

window.addEventListener('resize', () => { renderer.setSize(window.innerWidth, window.innerHeight); });

// ---- "phone camera" pass for NAYA: scene -> HDR target -> AgX tone mapping, slight background depth of
// field (the desk stays sharp), warm S-curve, vignette and fine grain. Pure three.js, no addons.
const post = createPhotoPass(renderer);

// ---- loop + FPS meter
let last = performance.now(), frames = 0, fpsT = 0, fps = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const a = arenas[state.which];
  a.update(dt);
  placeCamera(dt);
  renderer.toneMappingExposure = a.exposure;
  if (state.which === 'new') {
    renderer.toneMapping = THREE.AgXToneMapping;
    if (state.quality === 'high') post.render(a.scene, camera, now / 1000); else renderer.render(a.scene, camera);
  } else {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.render(a.scene, camera);
  }
  frames++; fpsT += dt;
  if (fpsT >= 0.5) { fps = Math.round(frames / fpsT); frames = 0; fpsT = 0;
    const r = renderer.info.render;
    info.textContent = `${state.which === 'new' ? 'NAYA (' + state.quality + ')' : 'PURANA'}  ${fps} fps\ndraw calls ${r.calls}  tris ${(r.triangles / 1000).toFixed(0)}k` + (state.which === 'new' ? `\nbuild ${arenas.new.buildMs} ms` : '');
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// for the automated check
window.__arenaSandbox = { renderer, camera, arenas, state, DESK_W, DESK_L };
