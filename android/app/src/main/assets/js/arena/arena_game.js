// js/arena/arena_game.js: puts the 5 realistic arenas into the real game (Step 8, part 1).
// main.js imports the desk functions from here instead of desk.js. Everything else is re-exported from
// the real desk.js unchanged (obstacles etc.); only the arena is new:
//   createDeskMesh()          -> the arena room (same 0.70 x 1.00 m duel desk, top at y = 0, same collider)
//   updateBlackboardDisplay() -> writes the match announcements on the arena's board
//   attachArena(ge)           -> once, after the renderer exists: old lights out, arena background / fog /
//                                environment / tone mapping in (HIGH also gets the photo pass)
//   switchArenaForMode(ge, m) -> at every match start: Story stage 1-3 A, 4-6 B, 7-9 C, 10 D, 11 E;
//                                Arcade, Daily and Pass & Play rotate A-E, never the same one twice in a row
//   updateArena(ge, dt)       -> every frame, after the pens moved: arena animation + LOW pen blob shadows
// The camera is untouched here (Classic). Camera views and the intro come in part 2.
// Logic ported from sandbox/desk_adapter.js, which stays for sandbox/arena.html tests.
import * as THREE from 'three';
import * as realDesk from '../desk.js?v=c2';
import { buildRealisticClassroom, ARENA_IDS, disposeArena } from './arena_classroom.js?v=g1';
import { createPhotoPass } from './arena_post.js?v=g1';
import { createBlobShadow, updateBlobShadow } from './pen_blob_shadow.js?v=g1';

export * from '../desk.js?v=c2';   // the local exports below take precedence

// LOW is the default (phones: 54-60 fps in all five arenas, Test 5). ?q=high for tests until part 3
// adds the Settings option. HIGH = sun shadows, environment map and the photo pass.
const QUALITY = new URLSearchParams(location.search).get('q') === 'high' ? 'high' : 'low';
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
  if (QUALITY === 'high') {
    const post = createPhotoPass(renderer);
    const rawRender = renderer.render.bind(renderer);
    renderer.render = (s, c) => (s === scene && renderer.getRenderTarget() === null)
      ? post.render(s, c, performance.now() / 1000)
      : rawRender(s, c);
  }
}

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
  else if (mode === 'pass_and_play' || (ge && ge.arcadeLevel)) id = pickRotationArena();   // Arcade + Daily set arcadeLevel
  else id = arenaForStage((ge && ge.currentStageId) || 1);
  switchArena(ge, id);
  return currentArenaId;
}

function switchArena(ge, id) {
  if (!ge || !ge.scene) return;
  if (id === currentArenaId && arena && ge.deskMesh === arena.root) return;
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

// Every frame, after main.js has interpolated the pens and before it renders.
export function updateArena(ge, dt) {
  if (!arena) return;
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
