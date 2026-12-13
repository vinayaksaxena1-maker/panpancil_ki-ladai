// js/arena/arena_game.js: puts the 5 realistic arenas into the real game (Step 8, part 1).
// main.js imports the desk functions from here instead of desk.js. Everything else is re-exported from
// the real desk.js unchanged (obstacles etc.); only the arena is new:
//   createDeskMesh()          -> the arena room (same 0.70 x 1.00 m duel desk, top at y = 0, same collider)
//   updateBlackboardDisplay() -> writes the match announcements on the arena's board
//   attachArena(ge)           -> once, after the renderer exists: old lights out, arena background / fog /
//                                environment / tone mapping in (HIGH also gets the photo pass)
//   switchArenaForMode(ge, m) -> at every match start: Story stage 1-3 A, 4-6 B, 7-9 C, 10 D, 11 E;
//                                Free Duel and Pass & Play use the picked table (ge.tableChoice);
//                                Arcade, Daily and Pass & Play rotate A-E, never the same one twice in a row
//   updateArena(ge, dt)       -> every frame, after the pens moved: intro camera, arena animation, LOW blob shadows
//   applyCameraView(camera)   -> main.js updateCameraView(): the chosen view (Classic = the old camera, exactly)
// Part 2: camera views (Classic / Real / Top, HUD button + Settings) and the match intro fly-around.
// Logic ported from sandbox/desk_adapter.js, which stays for sandbox/arena.html tests.
import * as THREE from 'three';
import * as realDesk from '../desk.js?v=c2';
import { buildRealisticClassroom, ARENA_IDS, disposeArena } from './arena_classroom.js?v=g1';
import { createPhotoPass } from './arena_post.js?v=g1';
import { createBlobShadow, updateBlobShadow } from './pen_blob_shadow.js?v=g1';

export * from '../desk.js?v=c2';   // the local exports below take precedence

// LOW is the default (phones: 54-60 fps in all five arenas, Test 5). HIGH = sun shadows, environment map
// and the photo pass, for strong phones / PCs: Settings -> GRAPHICS (settings.graphicsQuality).
// ?q=high|low overrides it for tests.
const Q_PARAM = new URLSearchParams(location.search).get('q');
function readSavedQuality() {
  if (Q_PARAM === 'high' || Q_PARAM === 'low') return Q_PARAM;
  try {   // read straight from the save: the desk is built inside the GameEngine constructor
    const st = JSON.parse(localStorage.getItem('penfight_save_v2') || '{}');
    return st && st.settings && st.settings.graphicsQuality === 'high' ? 'high' : 'low';
  } catch (e) { return 'low'; }
}
let QUALITY = readSavedQuality();
let photoPass = null;      // used only while QUALITY is 'high'
const ARENA_PARAM = new URLSearchParams(location.search).get('arena');   // ?arena=A..E forces one (tests)
const EXPOSURE = 1.45;

let arena = null;
let board = null;          // { tex, ctx, base, w, h }
let currentArenaId = 'A';
let lastRotationId = null;
let renderer = null;

function buildArena(id) {
  const t0 = performance.now();
  currentArenaId = ARENA_IDS.includes(id) ? id : 'A';
  arena = buildRealisticClassroom(null, { arenaId: currentArenaId, quality: QUALITY, animateFan: false });
  const group = arena.root;
  group.userData.duelDesk = arena.duelDesk;       // main.js setDeskScale (small-desk twist)
  group.userData.ceilingFan = arena.fanBlades;    // main.js animate loop spins it
  setupBoard();
  if (arena.lowPhone) {
    arena.blobs = [createBlobShadow(), createBlobShadow()];
    for (const b of arena.blobs) group.add(b);
  }
  window.__arena = { id: currentArenaId, quality: QUALITY, buildMs: Math.round(performance.now() - t0) };
  return group;
}

export function createDeskMesh(width, depth, thickness) {
  if (Math.abs(width - 0.70) > 1e-6 || Math.abs(depth - 1.00) > 1e-6) {
    console.warn('[arena] desk size changed:', width, depth, '- the arenas are built for 0.70 x 1.00');
  }
  return buildArena(ARENA_IDS.includes(ARENA_PARAM) ? ARENA_PARAM : 'A');
}

// Once, right after main.js has made the renderer and added the desk mesh.
export function attachArena(ge) {
  if (!ge || !ge.scene || !ge.renderer || renderer) return;
  renderer = ge.renderer;
  const scene = ge.scene;
  // the old room's lights (ambient, hemisphere, window sun) would double the arena's own lighting
  for (const o of [...scene.children]) if (o.isLight) scene.remove(o);
  applySceneLook(scene);
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  installCameraButton();
  installIntroControls(ge);
  syncSettingsUI();
  // The photo pass runs only while QUALITY is 'high'; the wrapper stays so Settings can switch it live.
  // Made before the wrapper, so it keeps the un-patched render; its render target is made on the first HIGH frame.
  photoPass = createPhotoPass(renderer);
  const rawRender = renderer.render.bind(renderer);
  renderer.render = (s, c) => {
    if (QUALITY === 'high' && s === scene && renderer.getRenderTarget() === null) {
      return photoPass.render(s, c, performance.now() / 1000);
    }
    return rawRender(s, c);
  };
}

export function getGraphicsQuality() { return QUALITY; }

// Settings -> GRAPHICS. Saves the choice and rebuilds the current arena with it (~1-2 s).
export function setGraphicsQuality(q) {
  q = q === 'high' ? 'high' : 'low';
  const ge = window.gameEngine;
  if (ge && ge.storage) ge.storage.save({ settings: { graphicsQuality: q } });
  if (q === QUALITY) { syncSettingsUI(); return; }
  QUALITY = q;
  syncSettingsUI();
  if (ge && ge.scene && arena) afterPaint(() => switchArena(ge, currentArenaId, { force: true }));
}
window.pfSetGraphicsQuality = (q) => setGraphicsQuality(q);

function applySceneLook(scene) {
  scene.background = arena.background;
  scene.fog = arena.fog;
  if (renderer) arena.environment = arena.makeEnvironment(renderer);   // null in LOW
  scene.environment = arena.environment || null;
}

export function arenaForStage(stageId) {
  const s = Number(stageId) || 1;
  if (s <= 3) return 'A';
  if (s <= 6) return 'B';
  if (s <= 9) return 'C';
  if (s === 10) return 'D';
  return 'E';
}

function pickRotationArena() {
  const pool = ARENA_IDS.filter((id) => id !== lastRotationId);
  lastRotationId = pool[Math.floor(Math.random() * pool.length)];
  return lastRotationId;
}

// At every match start (main.js setGameMode), before the round is reset.
export function switchArenaForMode(ge, mode) {
  let id;
  if (ARENA_IDS.includes(ARENA_PARAM)) id = ARENA_PARAM;
  // Free Duel + Pass & Play: the table picked on the Match Setup screen (js/tables.js resolves RANDOM)
  else if (ge && (ge.freeDuel || mode === 'pass_and_play') && ARENA_IDS.includes(ge.tableChoice)) id = ge.tableChoice;
  else if (mode === 'pass_and_play' || (ge && ge.arcadeLevel)) id = pickRotationArena();   // Arcade + Daily set arcadeLevel
  else id = arenaForStage((ge && ge.currentStageId) || 1);
  if (!ge || !ge.scene || (id === currentArenaId && arena && ge.deskMesh === arena.root)) return currentArenaId;
  // Building an arena blocks the page for ~1-2 s on a phone (Test 6: a frozen screen after FIGHT).
  // Show the loading label first, build once it is on screen; until then flick, timer and bot wait.
  Object.assign(loadState, { pending: true, canceled: false, wantIntro: false });
  if (window.hudController && typeof window.hudController.stopTimer === 'function') window.hudController.stopTimer();
  afterPaint(() => {
    switchArena(ge, id);
    updateBlackboardDisplay(lastAnnouncement);   // the new board starts blank
  }, () => {
    loadState.pending = false;
    if (loadState.canceled) return;
    if (loadState.wantIntro && introEnabled()) startIntro(ge, { keepBot: true });
    else releaseHeld(ge);
  });
  return id;
}

// ---- loading label: shown while an arena is built (match start, Settings -> GRAPHICS)
const loadState = { pending: false, canceled: false, wantIntro: false };
let lastAnnouncement = null;

function showLoading(on) {
  let el = document.getElementById('arena-loading');
  if (!el && on) {
    el = document.createElement('div');
    el.id = 'arena-loading';
    el.className = 'arena-loading';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="arena-loading__dots" aria-hidden="true"><i></i><i></i><i></i></span><span id="arena-loading-text"></span>';
    document.body.appendChild(el);
  }
  if (!el) return;
  if (on) document.getElementById('arena-loading-text').textContent = tr('hb.arena_loading', 'GETTING THE ARENA READY…');
  el.classList.toggle('is-on', !!on);
}

// Show the label, let the browser paint it, then run the heavy build. rAF fires before the paint and the
// timeout after it; the 300 ms fallback covers a hidden tab, where rAF does not run.
function afterPaint(build, done) {
  showLoading(true);
  let ran = false;
  const run = () => {
    if (ran) return;
    ran = true;
    try { build(); } finally { showLoading(false); done && done(); }
  };
  requestAnimationFrame(() => setTimeout(run, 0));
  setTimeout(run, 300);
}

// After setGameMode() has set up the match: fly around the arena first (if the intro is on)
export function startMatchIntro(ge) {
  if (loadState.pending) { loadState.wantIntro = true; return; }   // starts once the arena is built
  startIntro(ge);
}

function switchArena(ge, id, { force = false } = {}) {
  if (!ge || !ge.scene) return;
  if (!force && id === currentArenaId && arena && ge.deskMesh === arena.root) return;
  const oldRoot = ge.deskMesh;
  if (oldRoot) ge.scene.remove(oldRoot);
  if (arena) disposeArena(arena, ge.scene);   // one arena in memory at a time
  const group = buildArena(id);
  if (ge.deskScale && ge.deskScale !== 1 && arena.duelDesk) {
    arena.duelDesk.scale.set(ge.deskScale, 1, ge.deskScale);
  }
  ge.deskMesh = group;
  ge.scene.add(group);
  applySceneLook(ge.scene);
}

// ---- Feature 1 (KO moment): camera shake + hit sparks ------------------------------------------
// "Less effects" (Settings, extras.js pref lowfx): no shake, half the sparks.
function lowFx() { return !!(window.pfPref && window.pfPref('lowfx') === true); }

let shake = null;   // { amount, ms, start, base: Vector3 } while the camera is shaking
// Shake the camera by up to `amount` metres, fading to nothing over `ms`. The camera goes back to the
// exact place it started from. Skipped during the match intro (it owns the camera) and with lowfx.
export function shakeCamera(amount = 0.012, ms = 300) {
  const ge = window.gameEngine;
  if (!ge || !ge.camera || introState.active || lowFx()) return;
  const base = shake ? shake.base : ge.camera.position.clone();
  shake = { amount, ms, start: performance.now(), base };
}
function stepShake(ge) {
  if (!shake || !ge || !ge.camera) return;
  const cam = ge.camera;
  const t = (performance.now() - shake.start) / shake.ms;
  if (t >= 1 || introState.active) {
    cam.position.copy(shake.base);
    shake = null;
    return;
  }
  const a = shake.amount * (1 - t);
  cam.position.set(
    shake.base.x + (Math.random() * 2 - 1) * a,
    shake.base.y + (Math.random() * 2 - 1) * a * 0.6,
    shake.base.z + (Math.random() * 2 - 1) * a * 0.4
  );
  cam.updateMatrixWorld();
}

// 8 small sparks, made once and reused (no new meshes per hit, so memory does not grow).
const SPARK_COUNT = 8;
const SPARK_LIFE = 0.4;   // seconds
let sparks = null;
function ensureSparks(scene) {
  if (sparks && sparks.scene === scene) return sparks;
  if (sparks) sparks.items.forEach(it => { if (it.mesh.parent) it.mesh.parent.remove(it.mesh); });
  const geo = new THREE.BoxGeometry(0.007, 0.007, 0.007);
  const items = [];
  for (let i = 0; i < SPARK_COUNT; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfff3b0 : 0xffffff, transparent: true, opacity: 1, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    mesh.renderOrder = 10;
    scene.add(mesh);
    items.push({ mesh, vel: new THREE.Vector3(), age: SPARK_LIFE });
  }
  sparks = { scene, items };
  return sparks;
}
// Sparks fly out from `pos` ({x, y, z}) and fade in 0.4 s.
export function spawnSparks(pos) {
  const ge = window.gameEngine;
  if (!ge || !ge.scene || !pos) return;
  const pool = ensureSparks(ge.scene);
  const n = lowFx() ? SPARK_COUNT / 2 : SPARK_COUNT;
  for (let i = 0; i < n; i++) {
    const it = pool.items[i];
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.6;
    const sp = 0.45 + Math.random() * 0.45;
    if (it.mesh.parent !== ge.scene) ge.scene.add(it.mesh);   // an arena switch may have cleared the scene
    it.mesh.position.set(pos.x, pos.y + 0.01, pos.z);
    it.vel.set(Math.cos(ang) * sp, 0.35 + Math.random() * 0.5, Math.sin(ang) * sp);
    it.age = 0;
    it.mesh.visible = true;
    it.mesh.material.opacity = 1;
  }
}
function stepSparks(dt) {
  if (!sparks) return;
  for (const it of sparks.items) {
    if (it.age >= SPARK_LIFE) continue;
    it.age += dt;
    if (it.age >= SPARK_LIFE) { it.mesh.visible = false; continue; }
    it.vel.y -= 2.5 * dt;
    it.mesh.position.addScaledVector(it.vel, dt);
    it.mesh.rotation.x += dt * 12;
    it.mesh.rotation.y += dt * 9;
    it.mesh.material.opacity = 1 - it.age / SPARK_LIFE;
  }
}

// Every frame, after main.js has interpolated the pens and before it renders.
export function updateArena(ge, dt) {
  if (!arena) return;
  stepIntroFrame(ge);
  stepShake(ge);
  stepSparks(dt);
  if (arena.update) arena.update(dt);
  if (!arena.blobs) return;
  const s = (ge && ge.deskScale) || 1;
  const pens = ge ? [ge.playerPen, ge.opponentPen] : [];
  arena.blobs.forEach((b, i) => {
    const pen = pens[i];
    if (!pen || pen.isFallen || !pen.mesh) { b.visible = false; return; }
    updateBlobShadow(b, pen.mesh, pen.config, 0.35 * s, 0.5 * s);
  });
}

// ---- blackboard: keep the arena's board, add the game's chalk announcement on top of it
function setupBoard() {
  board = null;
  const tex = arena.board && arena.board.material && arena.board.material.map;
  const img = tex && tex.image;
  if (!img || typeof img.getContext !== 'function') return;   // an arena without a writable board
  const base = document.createElement('canvas');
  base.width = img.width; base.height = img.height;
  base.getContext('2d').drawImage(img, 0, 0);
  board = { tex, ctx: img.getContext('2d'), base, w: img.width, h: img.height };
}

export function updateBlackboardDisplay(announcement = null) {
  lastAnnouncement = announcement;
  if (!board) { if (!arena) realDesk.updateBlackboardDisplay(announcement); return; }
  const { ctx, base, w, h, tex } = board;
  ctx.drawImage(base, 0, 0);
  if (announcement) {
    const bw = w * 0.62, bh = h * 0.2, x = (w - bw) / 2 + w * 0.08, y = h * 0.6;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(240,214,120,0.8)'; ctx.lineWidth = 4; ctx.setLineDash([22, 5]);
    ctx.strokeRect(x, y, bw, bh);
    ctx.setLineDash([]);
    ctx.font = `bold ${Math.round(h * 0.075)}px "Courier New", monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(247,216,110,0.92)';
    ctx.fillText(String(announcement), x + bw / 2, y + bh / 2, bw * 0.92);
    ctx.restore();
  }
  tex.needsUpdate = true;
}

// ======================================================================= camera views (part 2)
const CAM_VIEWS = ['classic', 'real', 'top'];
const tr = (key, fallback) => {
  const t = window.t;
  if (typeof t !== 'function') return fallback;
  const v = t(key);
  return v && v !== key ? v : fallback;
};
const camLabel = (v) => tr('hb.cam_' + v, v.toUpperCase());

function savedSettings() {
  try {
    const ge = window.gameEngine;
    const st = ge && ge.storage && ge.storage.load();
    return (st && st.settings) || {};
  } catch (e) { return {}; }
}
function saveSettings(partial) {
  const ge = window.gameEngine;
  if (ge && ge.storage) ge.storage.save({ settings: partial });
}

export function getCameraView() {
  const q = new URLSearchParams(location.search).get('cam');   // ?cam=real|top (tests)
  if (CAM_VIEWS.includes(q)) return q;
  const v = savedSettings().cameraView;
  return CAM_VIEWS.includes(v) ? v : 'classic';
}
function introEnabled() {
  const q = new URLSearchParams(location.search).get('intro');
  if (q === '0' || q === 'false') return false;
  return savedSettings().introEnabled !== false;
}

// Classic = main.js's old updateCameraView() numbers, unchanged. Real and Top from the sandbox (approved).
export function getCameraPose(view = getCameraView()) {
  const aspect = window.innerWidth / window.innerHeight;
  const P = (fov, px, py, pz, lx, ly, lz) => ({ fov, pos: new THREE.Vector3(px, py, pz), lookAt: new THREE.Vector3(lx, ly, lz) });
  if (view === 'real') {
    if (aspect <= 0.75) return P(60, 0, 0.74, 1.22, 0, 0.0, -0.62);
    return P(54, 0, 0.68, 1.18, 0, 0.02, -0.42);
  }
  if (view === 'top') {
    if (aspect <= 0.75) return P(58, 0, 1.62, 0.24, 0, 0.0, -0.06);
    if (aspect >= 1.2) return P(58, 0, 1.66, 0.06, 0, 0.0, -0.22);
    return P(56, 0, 1.60, 0.16, 0, 0.0, -0.14);
  }
  if (aspect >= 1.2) return P(55, 0, 0.90, 1.05, 0, 0.08, -0.16);   // landscape (PC)
  if (aspect <= 0.75) return P(66, 0, 1.05, 0.94, 0, 0.10, -0.18);  // portrait (phone)
  return P(60, 0, 0.95, 1.02, 0, 0.08, -0.18);                      // tablet
}

export function applyCameraView(camera, view = getCameraView()) {
  if (!camera) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  if (introState.active) { camera.updateProjectionMatrix(); return; }   // the intro owns the camera
  const pose = getCameraPose(view);
  camera.fov = pose.fov;
  camera.position.copy(pose.pos);
  camera.lookAt(pose.lookAt);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

export function setCameraView(view) {
  if (!CAM_VIEWS.includes(view)) return;
  saveSettings({ cameraView: view });
  const ge = window.gameEngine;
  if (ge && ge.camera) applyCameraView(ge.camera, view);
  syncSettingsUI();
}

// HUD button, bottom right (power meter is on the left, pause at the top right): one tap = next view
function installCameraButton() {
  const wrap = document.querySelector('#game-hud-overlay .bh-wrap');
  if (!wrap || document.getElementById('hud-cam-btn')) return;
  const btn = document.createElement('button');
  btn.id = 'hud-cam-btn';
  btn.type = 'button';
  btn.className = 'hud-cam-btn';
  btn.setAttribute('aria-label', 'Switch camera view');
  btn.innerHTML = '<span class="pf-icon" aria-hidden="true">videocam</span><span id="hud-cam-label"></span>';
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());   // never starts a flick
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const cur = getCameraView();
    setCameraView(CAM_VIEWS[(CAM_VIEWS.indexOf(cur) + 1) % CAM_VIEWS.length]);
  });
  wrap.appendChild(btn);
}

function syncSettingsUI() {
  const view = getCameraView();
  const lbl = document.getElementById('hud-cam-label');
  if (lbl) lbl.textContent = camLabel(view);
  for (const v of CAM_VIEWS) {
    const b = document.getElementById('setting-cam-' + v);
    if (b) { b.classList.toggle('is-on', v === view); b.setAttribute('aria-pressed', String(v === view)); }
  }
  for (const q of ['low', 'high']) {
    const b = document.getElementById('setting-gfx-' + q);
    if (b) { b.classList.toggle('is-on', q === QUALITY); b.setAttribute('aria-pressed', String(q === QUALITY)); }
  }
  const it = document.getElementById('setting-intro-toggle');
  if (it) it.setAttribute('aria-pressed', String(introEnabled()));
}

// Settings screen (index.html, Honors -> Settings -> CAMERA)
window.pfSetCameraView = (v) => setCameraView(v);
window.pfToggleIntro = () => {
  const on = !introEnabled();
  saveSettings({ introEnabled: on });
  if (!on && introState.active) finishIntro(window.gameEngine, { canceled: false });
  syncSettingsUI();
};
window.pfSyncCameraSettings = syncSettingsUI;

// ======================================================================= match intro (part 2)
// 3.5 s fly-around at match start only (not each round, not on Restart). Tap anywhere skips it.
// While it runs: no flick, the turn timer waits and the bot's opening shot waits. rules.js / bot.js are
// untouched: the game engine's own methods are wrapped once (same logic as sandbox/desk_adapter.js).
const INTRO_DURATION = 3.5;
const ARENA_NAMES = { A: 'CLASS 7', B: 'LUNCH BREAK', C: 'CLASS 8', D: 'STAFF ROOM CORRIDOR', E: 'SCHOOL HALL FINAL' };
const introState = {
  active: false, elapsed: 0, lastTick: 0, deferredTimerSec: null, deferredBot: false, botTimerId: null,
  posCurve: null, lookCurve: null, endFov: 60, origStartTimer: null, hooked: false,
};

function getIntroCurves(arenaId, endPose) {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  let posPts, lookPts;
  if (arenaId === 'D') {
    posPts = [V3(1.10, 1.55, -4.5), V3(-1.05, 1.28, -2.2), V3(-0.35, 0.98, 0.22), endPose.pos.clone()];
    lookPts = [V3(0.0, 0.55, -5.5), V3(-0.1, 0.12, -1.6), endPose.lookAt.clone(), endPose.lookAt.clone()];
  } else if (arenaId === 'E') {
    posPts = [V3(1.75, 2.15, -4.8), V3(-1.15, 1.45, -2.0), V3(-0.42, 1.05, 0.18), endPose.pos.clone()];
    lookPts = [V3(0.0, 0.95, -5.8), V3(0.0, 0.25, -1.8), endPose.lookAt.clone(), endPose.lookAt.clone()];
  } else {
    posPts = [V3(1.85, 1.45, -3.7), V3(-0.85, 1.25, -1.7), V3(-0.35, 0.96, 0.24), endPose.pos.clone()];
    lookPts = [V3(-0.35, 0.72, -4.8), V3(0.0, 0.15, -1.2), endPose.lookAt.clone(), endPose.lookAt.clone()];
  }
  return { posCurve: new THREE.CatmullRomCurve3(posPts), lookCurve: new THREE.CatmullRomCurve3(lookPts) };
}

function ensureIntroBanner() {
  const wrap = document.querySelector('#game-hud-overlay .bh-wrap');
  if (!wrap) return null;
  let el = document.getElementById('hud-intro-banner');
  if (!el) {
    el = document.createElement('div');
    el.id = 'hud-intro-banner';
    el.className = 'hud-intro-banner';
    el.innerHTML = '<img id="hud-intro-avatar" src="" alt="">' +
      '<div class="hud-intro-banner__txt"><span id="hud-intro-stage"></span><span id="hud-intro-rival"></span>' +
      '<span id="hud-intro-line" hidden></span><span id="hud-intro-skip"></span></div>';
    wrap.appendChild(el);
  }
  return el;
}

function showIntroBanner(visible) {
  const el = ensureIntroBanner();
  if (!el) return;
  if (!visible) { el.classList.remove('is-on'); return; }
  const stageText = document.getElementById('hud-recess-pill')?.textContent || 'MATCH';
  const arenaLabel = tr('hb.arena_' + currentArenaId, ARENA_NAMES[currentArenaId] || 'CLASS 7');
  const rivalName = document.getElementById('hud-p2-name')?.textContent || 'RIVAL';
  const rivalAvatar = document.getElementById('hud-p2-avatar')?.getAttribute('src') || '';
  const img = document.getElementById('hud-intro-avatar');
  if (img) {
    const ok = rivalAvatar && !rivalAvatar.startsWith('data:image/gif');
    if (ok) img.src = rivalAvatar;
    img.hidden = !ok;
  }
  document.getElementById('hud-intro-stage').textContent = `${stageText} • ${arenaLabel}`;
  document.getElementById('hud-intro-rival').textContent = `VS ${rivalName}`;
  // Reward plan feature 6: the rival's opening line (Story only: not Pass & Play, Arcade or Daily)
  const lineEl = document.getElementById('hud-intro-line');
  if (lineEl) {
    const ge = window.gameEngine;
    const story = ge && ge.rules && ge.rules.mode === 'bot' && !ge.arcadeLevel && typeof window.pfRivalDialogue === 'function';
    const line = story ? window.pfRivalDialogue(ge.currentStageId || 1, 'intro') : '';
    lineEl.textContent = line ? `"${line}"` : '';
    lineEl.hidden = !line;
  }
  document.getElementById('hud-intro-skip').textContent = tr('hb.intro_skip', 'TAP ANYWHERE TO SKIP');
  el.classList.add('is-on');
}

function isHudBlockedForIntro() {
  const vis = (id) => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none'; };
  if (window.hudController && typeof window.hudController.isPaused === 'function' && window.hudController.isPaused()) return true;
  return vis('howto-modal') || vis('pause-menu-modal') || vis('home-overlay');
}

function startIntro(ge, { keepBot = false } = {}) {
  if (!introEnabled() || !ge || !ge.camera) return;
  if (introState.botTimerId) { clearTimeout(introState.botTimerId); introState.botTimerId = null; }
  const pose = getCameraPose(getCameraView());
  const { posCurve, lookCurve } = getIntroCurves(currentArenaId, pose);
  Object.assign(introState, {
    posCurve, lookCurve, endFov: pose.fov, active: true, elapsed: 0, lastTick: performance.now(),
    deferredBot: keepBot ? introState.deferredBot : false,
    deferredTimerSec: keepBot && introState.deferredTimerSec ? introState.deferredTimerSec : (ge.turnTimeSec || 165),
  });
  if (window.hudController && typeof window.hudController.stopTimer === 'function') window.hudController.stopTimer();
  showTimerText(introState.deferredTimerSec);
  // a microtask later: launch*Match() has then set the HUD stage / player names
  queueMicrotask(() => { if (introState.active) showIntroBanner(true); });
}

function showTimerText(sec) {
  const timerEl = document.getElementById('hud-match-timer');
  if (!timerEl) return;
  const s = Math.max(0, Math.round(sec));
  timerEl.textContent = `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
}

function finishIntro(ge, { canceled = false } = {}) {
  if (!introState.active) return;
  introState.active = false;
  introState.posCurve = null;
  introState.lookCurve = null;
  showIntroBanner(false);
  if (ge && ge.camera) applyCameraView(ge.camera);
  if (canceled) return;
  releaseHeld(ge);
}

// The intro (or the arena loading) is over: start the turn timer and the bot's deferred opening shot.
function releaseHeld(ge) {
  const hud = window.hudController;
  if (hud && typeof hud.isVisible === 'function' && hud.isVisible() && typeof introState.origStartTimer === 'function') {
    introState.origStartTimer.call(hud, introState.deferredTimerSec || (ge && ge.turnTimeSec) || 165);
  }
  if (ge && ge.rules && ge.rules.mode === 'bot' && ge.rules.activeTurn === 'opponent' && !ge.rules.matchOver && !ge.isSimulating && introState.deferredBot) {
    introState.deferredBot = false;
    introState.botTimerId = setTimeout(() => {
      introState.botTimerId = null;
      if (!isHeld() && !ge.rules.matchOver && ge.rules.activeTurn === 'opponent' && !ge.isSimulating) ge.executeBotFlick();
    }, 450);
  }
}

function stepIntroFrame(ge) {
  if (!introState.active || !introState.posCurve || !ge || !ge.camera) return;
  const now = performance.now();
  const dt = Math.min(1.0, Math.max(0, (now - introState.lastTick) / 1000));   // slow phones: still ~3.5 s
  introState.lastTick = now;
  if (!isHudBlockedForIntro() && !document.hidden) introState.elapsed += dt;
  const t = Math.min(1, introState.elapsed / INTRO_DURATION);
  const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const cam = ge.camera;
  cam.fov = THREE.MathUtils.lerp(56, introState.endFov, ease);
  cam.position.copy(introState.posCurve.getPoint(ease));
  cam.lookAt(introState.lookCurve.getPoint(ease));
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  if (t >= 1) finishIntro(ge, { canceled: false });
}

// The match is on hold while the arena is being built or the intro flies
function isHeld() { return introState.active || loadState.pending; }

function installIntroControls(ge) {
  const hud = window.hudController;
  if (introState.hooked || !ge || !hud) return;
  introState.hooked = true;

  // 1. no flick / aim during the intro
  if (ge.rules && typeof ge.rules.isInteractionAllowed === 'function') {
    const origAllowed = ge.rules.isInteractionAllowed.bind(ge.rules);
    ge.rules.isInteractionAllowed = (side) => (isHeld() ? false : origAllowed(side));
  }
  // 2. the bot's opening shot waits for the end of the intro
  if (typeof ge.executeBotFlick === 'function') {
    const origBot = ge.executeBotFlick.bind(ge);
    ge.executeBotFlick = () => {
      if (isHeld()) { introState.deferredBot = true; return; }
      return origBot();
    };
  }
  // 3. the turn timer waits too
  if (typeof hud.startTimer === 'function') {
    introState.origStartTimer = hud.startTimer;
    hud.startTimer = (sec = 165) => {
      introState.deferredTimerSec = sec;
      if (isHeld()) { showTimerText(sec); return; }
      return introState.origStartTimer.call(hud, sec);
    };
  }
  // 4. tap anywhere skips (the tap never becomes a flick); the pause button still works
  window.addEventListener('pointerdown', (e) => {
    if (!introState.active || isHudBlockedForIntro()) return;
    if (e.target && e.target.closest && e.target.closest('#hud-pause-btn, #pause-menu-modal, #howto-modal')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    finishIntro(ge, { canceled: false });
  }, true);
  // 5. quit / restart / pause / background
  hud.on('quit', () => { loadState.canceled = true; introState.deferredBot = false; finishIntro(ge, { canceled: true }); });
  // restart: main.js resetSandbox() already schedules the bot's opening shot, so drop the deferred one
  hud.on('restart', () => { introState.deferredBot = false; finishIntro(ge, { canceled: false }); });
  hud.on('pause', () => { introState.lastTick = performance.now(); });
  document.addEventListener('visibilitychange', () => { introState.lastTick = performance.now(); });

  window.__arenaIntro = {
    state: () => ({ loading: loadState.pending, active: introState.active, enabled: introEnabled(), elapsed: +introState.elapsed.toFixed(2), deferredBot: introState.deferredBot }),
    skip: () => finishIntro(ge, { canceled: false }),
  };
}
