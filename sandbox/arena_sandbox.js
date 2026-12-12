// sandbox/arena_sandbox.js — page controller for sandbox/arena.html (SANDBOX ONLY)
// Shows the game's current arena (PURANA, built with js/desk.js exactly like main.js does) and the new
// realistic classroom (NAYA, sandbox/arena_classroom.js) with the same camera and the same two pens,
// so the two can be compared on a phone. Imports from js/ are read-only: nothing in the game changes.

import * as THREE from 'three';
import { createDeskMesh } from '../js/desk.js';
import { PEN_CONFIGS, createPenMesh } from '../js/pens.js';
import { buildRealisticClassroom, ARENA_IDS, ARENA_PRESETS, disposeArena, DESK_W, DESK_L } from './arena_classroom.js?v=lo4';
import { createPhotoPass } from './arena_post.js';
import { createBlobShadow, updateBlobShadow } from './pen_blob_shadow.js?v=b2';

const stage = document.getElementById('stage');
const info = document.getElementById('sb-info');

// Phone speed tests from the URL (sandbox only), e.g. arena.html?pr=1&aa=0&sh=0
//   pr = pixel ratio cap for PURANA and NAYA (default: 2 on HIGH, 1.25 on LOW)
//   aa = 0 turns antialias off, sh = 0 turns shadows off
const qs = new URLSearchParams(location.search);
const PR_CAP = qs.has('pr') ? Math.max(0.5, Math.min(2, parseFloat(qs.get('pr')) || 1)) : null;
const AA = qs.get('aa') !== '0';
const SHADOWS = qs.get('sh') !== '0';
const pixelRatioFor = (q) => Math.min(window.devicePixelRatio, PR_CAP ?? (q === 'high' ? 2 : 1.25));

const renderer = new THREE.WebGLRenderer({ antialias: AA, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(pixelRatioFor('high'));
renderer.shadowMap.enabled = SHADOWS;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
// count every render of a frame (HIGH draws the scene, then post passes; auto-reset showed only the last pass)
renderer.info.autoReset = false;
stage.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(66, window.innerWidth / window.innerHeight, 0.05, 30);

// ---- the two pens, placed like a round start (player near, opponent far), same on both arenas
function makePens(all = false) {
  const g = new THREE.Group();
  const list = Object.values(PEN_CONFIGS);
  if (!all) {
    const p = PEN_CONFIGS.reynolds045 || list[0];
    const o = PEN_CONFIGS.trimax || list[1];
    const a = createPenMesh(p); a.position.set(0.05, p.radius, 0.40); a.rotation.y = Math.PI / 2; g.add(a);
    const b = createPenMesh(o); b.position.set(-0.04, o.radius, -0.40); b.rotation.y = Math.PI / 2; g.add(b);
  } else {
    const cols = 3;
    list.forEach((cfg, idx) => {
      const m = createPenMesh(cfg);
      const row = Math.floor(idx / cols), col = idx % cols;
      const rows = Math.ceil(list.length / cols);
      const x = (col - (cols - 1) / 2) * 0.19;
      const z = rows <= 1 ? 0 : -0.32 + (row / (rows - 1)) * 0.42;
      m.position.set(x, cfg.radius, z);
      m.rotation.y = Math.PI / 2;
      g.add(m);
    });
  }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const cfgs = all ? list : [PEN_CONFIGS.reynolds045 || list[0], PEN_CONFIGS.trimax || list[1]];
  g.children.forEach((pen, i) => { pen.userData.penCfg = cfgs[i]; });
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
function buildNew(quality, arenaId = state.arenaId) {
  const scene = new THREE.Scene();
  const t0 = performance.now();
  const c = buildRealisticClassroom(renderer, { arenaId, quality });
  scene.add(c.root);
  const pens = makePens(state.allPens);
  pens.name = 'sandboxPens';
  scene.add(pens);
  if (c.lowPhone) {
    // LOW has no sun shadow: fake blob shadows under the (still) pens
    pens.updateMatrixWorld(true);
    for (const p of pens.children) {
      const b = createBlobShadow();
      updateBlobShadow(b, p, p.userData.penCfg);
      scene.add(b);
    }
  }
  scene.environment = c.environment;
  scene.background = c.background;
  scene.fog = c.fog;
  return { arena: c, scene, exposure: 1.45, update: c.update, setSun: c.setSun, buildMs: Math.round(performance.now() - t0) };
}

const state = { which: 'new', arenaId: 'A', cam: 'pro', quality: 'high', sun: true, allPens: false };
arenas.old = buildOld();
arenas.new = buildNew(state.quality, state.arenaId);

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

function rebuildNewArena() {
  disposeArena(arenas.new.arena, arenas.new.scene);
  disposeScene(arenas.new.scene);
  arenas.new = buildNew(state.quality, state.arenaId);
  arenas.new.setSun(state.sun);
}

// ---- buttons (≥48px, tap only)
const btn = (id) => document.getElementById(id);
const arenaBtns = [...document.querySelectorAll('.sb-arena')];
function refreshButtons() {
  btn('sb-new').setAttribute('aria-pressed', String(state.which === 'new'));
  btn('sb-old').setAttribute('aria-pressed', String(state.which === 'old'));
  for (const b of arenaBtns) {
    const id = b.dataset.arena;
    const ready = Boolean(ARENA_PRESETS[id]);
    b.setAttribute('aria-pressed', String(state.which === 'new' && state.arenaId === id));
    b.disabled = !ready || state.which === 'old';
    b.style.opacity = b.disabled ? 0.4 : 1;
    b.title = ready ? ARENA_PRESETS[id].name : `${id} (coming in Step 3)`;
  }
  btn('sb-cam').textContent = 'CAMERA: ' + ({ pro: 'NAYA GAME', game: 'GAME', photo: 'PHOTO', orbit: 'GHOOMO' }[state.cam] || 'FREE');
  btn('sb-q').textContent = 'QUALITY: ' + (state.quality === 'high' ? 'HIGH' : 'LOW');
  const lowNoSun = state.quality === 'low';
  btn('sb-sun').textContent = lowNoSun ? 'DHOOP: OFF (LOW)' : 'DHOOP: ' + (state.sun ? 'ON' : 'OFF');
  btn('sb-pens').textContent = 'PENS: ' + (state.allPens ? 'ALL' : '2');
  btn('sb-pens').setAttribute('aria-pressed', String(state.allPens));
  const off = state.which === 'old';
  btn('sb-q').disabled = off; btn('sb-sun').disabled = off || lowNoSun;
  btn('sb-q').style.opacity = off ? 0.4 : 1;
  btn('sb-sun').style.opacity = off || lowNoSun ? 0.4 : 1;
}
btn('sb-new').addEventListener('click', () => { state.which = 'new'; refreshButtons(); });
btn('sb-old').addEventListener('click', () => { state.which = 'old'; refreshButtons(); });
for (const b of arenaBtns) {
  b.addEventListener('click', () => {
    const id = b.dataset.arena;
    if (!ARENA_PRESETS[id]) return;
    state.which = 'new';
    state.arenaId = id;
    rebuildNewArena();
    refreshButtons();
  });
}
btn('sb-cam').addEventListener('click', () => { state.cam = { pro: 'game', game: 'photo', photo: 'orbit', orbit: 'pro' }[state.cam] || 'pro'; refreshButtons(); });
btn('sb-q').addEventListener('click', () => {
  state.quality = state.quality === 'high' ? 'low' : 'high';
  rebuildNewArena();
  renderer.setPixelRatio(pixelRatioFor(state.quality));
  renderer.setSize(window.innerWidth, window.innerHeight);
  refreshButtons();
});
btn('sb-sun').addEventListener('click', () => { state.sun = !state.sun; arenas.new.setSun(state.sun); refreshButtons(); });
btn('sb-pens').addEventListener('click', () => {
  state.allPens = !state.allPens;
  rebuildNewArena();
  refreshButtons();
});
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

// ---- BENCH: phone speed test. Runs NAYA LOW (current arena) with one change at a time, 4 s each,
// and lists the fps of every case on screen, so a single screenshot shows what makes the arena slow.
const bench = { frames: 0, noUpdate: false, running: false };
const BENCH_CASES = [
  ['abhi jaisa (LOW)', {}],
  ['shadow PCF (soft nahi)', { type: THREE.PCFShadowMap }],
  ['shadow BASIC', { type: THREE.BasicShadowMap }],
  ['shadow sirf desk par', { deskOnly: true }],
  ['env map nahi', { env: false }],
  ['point lights nahi', { points: false }],
  ['lambert material', { lambert: true }],
  ['fog nahi', { fog: false }],
  ['arena update band', { noUpdate: true }],
  ['shadow bilkul off', { off: true }],
  ['PCF + desk + no env + no points', { type: THREE.PCFShadowMap, deskOnly: true, env: false, points: false }],
];

function benchApply(cfg) {
  const a = arenas.new, root = a.arena.root, desk = a.arena.duelDesk;
  renderer.shadowMap.enabled = SHADOWS && !cfg.off;
  renderer.shadowMap.type = cfg.type ?? THREE.PCFSoftShadowMap;
  if (!('env0' in a)) { a.env0 = a.scene.environment; a.fog0 = a.scene.fog; }
  a.scene.environment = cfg.env === false ? null : a.env0;
  a.scene.fog = cfg.fog === false ? null : a.fog0;
  bench.noUpdate = !!cfg.noUpdate;
  const deskParts = new Set();
  if (desk) desk.traverse((o) => deskParts.add(o));
  root.traverse((o) => {
    if (o.isPointLight) o.visible = cfg.points !== false;
    if (!o.isMesh) return;
    if (o.userData.rs0 === undefined) o.userData.rs0 = o.receiveShadow;
    o.receiveShadow = cfg.deskOnly ? deskParts.has(o) : o.userData.rs0;
    if (o.userData.mat0 === undefined) o.userData.mat0 = o.material;
    const m0 = o.userData.mat0;
    if (cfg.lambert && m0 && m0.isMeshStandardMaterial) {
      o.userData.lam ??= new THREE.MeshLambertMaterial({
        map: m0.map, color: m0.color, transparent: m0.transparent, opacity: m0.opacity,
        alphaTest: m0.alphaTest, side: m0.side, vertexColors: m0.vertexColors,
      });
      o.material = o.userData.lam;
    } else {
      o.material = m0;
    }
  });
  a.scene.traverse((o) => {
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) m.needsUpdate = true;
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function runBench() {
  if (bench.running) return;
  bench.running = true;
  const out = btn('sb-bench-out');
  const bar = document.querySelector('.sb-bar');
  bar.style.pointerEvents = 'none'; bar.style.opacity = '0.5';
  state.which = 'new';
  if (state.quality !== 'low') {
    state.quality = 'low';
    rebuildNewArena();
    renderer.setPixelRatio(pixelRatioFor('low'));
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  refreshButtons();
  const rows = [];
  const head = `BENCH  NAYA ${state.arenaId} LOW  pr ${renderer.getPixelRatio().toFixed(2)}  ${renderer.domElement.width}x${renderer.domElement.height}`;
  out.style.display = 'block';
  for (let i = 0; i < BENCH_CASES.length; i++) {
    const [name, cfg] = BENCH_CASES[i];
    out.textContent = `${head}\n${rows.join('\n')}\n(${i + 1}/${BENCH_CASES.length}) ${name} ...`;
    benchApply(cfg);
    await wait(1200);                       // shader compile + warm-up
    bench.frames = 0;
    const t0 = performance.now();
    await wait(3000);
    const fpsCase = Math.round(bench.frames / ((performance.now() - t0) / 1000));
    rows.push(`${String(fpsCase).padStart(3)} fps  ${name}`);
  }
  benchApply({});
  out.textContent = `${head}\n${rows.join('\n')}\n(poora hua: screenshot lo, phir yahan tap karo)`;
  window.__arenaSandbox.benchResult = rows.slice();
  bar.style.pointerEvents = ''; bar.style.opacity = '';
  bench.running = false;
}
btn('sb-bench').addEventListener('click', () => { runBench(); });
btn('sb-bench-out').addEventListener('click', () => { if (!bench.running) btn('sb-bench-out').style.display = 'none'; });

// ---- loop + FPS meter
let last = performance.now(), frames = 0, fpsT = 0, fps = 0;
function frame(now) {
  const realDt = (now - last) / 1000; last = now;
  const dt = Math.min(0.05, realDt);
  const a = arenas[state.which];
  renderer.info.reset();
  if (!bench.noUpdate) a.update(dt);
  bench.frames++;
  placeCamera(dt);
  renderer.toneMappingExposure = a.exposure;
  if (state.which === 'new') {
    renderer.toneMapping = THREE.AgXToneMapping;
    if (state.quality === 'high') post.render(a.scene, camera, now / 1000); else renderer.render(a.scene, camera);
  } else {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.render(a.scene, camera);
  }
  // real time, not the 50 ms-capped dt: with the capped dt the meter could never show less than 20 fps
  frames++; fpsT += realDt;
  if (fpsT >= 0.5) { fps = Math.round(frames / fpsT); frames = 0; fpsT = 0;
    const r = renderer.info.render, mem = renderer.info.memory;
    info.textContent = `${state.which === 'new' ? 'NAYA ' + state.arenaId + ' (' + state.quality + ')' : 'PURANA'}  ${fps} fps\ndraw calls ${r.calls}  tris ${(r.triangles / 1000).toFixed(0)}k\ngeo ${mem.geometries}  tex ${mem.textures}` + (state.which === 'new' ? `  build ${arenas.new.buildMs} ms` : '') +
      `\npr ${renderer.getPixelRatio().toFixed(2)}  aa ${AA ? 'on' : 'off'}  shadow ${SHADOWS ? 'on' : 'off'}  ${renderer.domElement.width}x${renderer.domElement.height}`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// for the automated check
window.__arenaSandbox = {
  renderer,
  camera,
  arenas,
  state,
  ARENA_IDS,
  DESK_W,
  DESK_L,
  switchArena(id) {
    state.which = 'new';
    state.arenaId = id;
    rebuildNewArena();
    refreshButtons();
    return renderer.info.memory;
  },
  getMemory() { return { ...renderer.info.memory }; },
};
