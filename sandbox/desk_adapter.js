// SANDBOX ONLY. Stand-in for js/desk.js, used by sandbox/game.html (the real game with the new arena).
// sandbox/game.html maps the game's own import of desk.js to this file, so js/main.js and every other
// game file run unchanged. Everything is re-exported from the real desk.js; only the arena is swapped:
//   createDeskMesh()          -> the realistic classroom (same 0.70 x 1.00 m duel desk, top at y = 0)
//   updateBlackboardDisplay() -> writes the match announcements on the new board
// What this file does on the first frame (remove the old lights, set environment / fog / tone mapping,
// photo pass) is exactly what js/main.js will have to do when the arena moves into the game.
import * as THREE from 'three';
import * as realDesk from '../js/desk.js?v=real';
import { buildRealisticClassroom } from './arena_classroom.js';
import { createPhotoPass } from './arena_post.js';

export * from '../js/desk.js?v=real';   // the local exports below take precedence

const QUALITY = new URLSearchParams(location.search).get('q') === 'low' ? 'low' : 'high';
const EXPOSURE = 1.45;
let arena = null;
let board = null;   // { tex, ctx, base }

export function createDeskMesh(width, depth, thickness) {
  if (Math.abs(width - 0.70) > 1e-6 || Math.abs(depth - 1.00) > 1e-6) {
    console.warn('[sandbox arena] game desk size changed:', width, depth, '- the new arena is built for 0.70 x 1.00');
  }
  const t0 = performance.now();
  arena = buildRealisticClassroom(null, { quality: QUALITY, animateFan: false });
  const group = arena.root;
  group.userData.duelDesk = arena.duelDesk;       // main.js setDeskScale (small-desk twist)
  group.userData.ceilingFan = arena.fanBlades;    // main.js animate loop spins it
  setupBoard();
  group.add(makeFrameHook());
  window.__sandboxArena = { quality: QUALITY, buildMs: Math.round(performance.now() - t0), arena, thickness };
  return group;
}

// ---- blackboard: keep the realistic board, add the game's chalk announcement on top of it
function setupBoard() {
  const tex = arena.board.material.map;
  const img = tex.image;
  const base = document.createElement('canvas');
  base.width = img.width; base.height = img.height;
  base.getContext('2d').drawImage(img, 0, 0);
  board = { tex, ctx: img.getContext('2d'), base, w: img.width, h: img.height };
}

export function updateBlackboardDisplay(announcement = null) {
  if (!board) { realDesk.updateBlackboardDisplay(announcement); return; }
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

// ---- first-frame setup + per-frame update, without touching main.js:
// an invisible mesh whose onBeforeRender hands us the renderer and the scene.
function makeFrameHook() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  const hook = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }));
  hook.name = 'sandboxArenaHook';
  hook.frustumCulled = false;
  hook.renderOrder = -1000;
  let adopted = false, last = performance.now();
  hook.onBeforeRender = (renderer, scene) => {
    if (!adopted) {
      adopted = true;
      queueMicrotask(() => adoptScene(renderer, scene));   // after this render call, never in the middle of it
    }
    const now = performance.now();
    arena.update(Math.min(0.1, (now - last) / 1000));
    last = now;
  };
  return hook;
}

function adoptScene(renderer, scene) {
  // the old arena's lights (ambient, hemisphere, window sun) would double the new room's lighting
  const removed = [];
  for (const o of [...scene.children]) if (o.isLight) { scene.remove(o); removed.push(o.type); }
  scene.background = arena.background;
  scene.fog = arena.fog;
  scene.environment = arena.makeEnvironment(renderer);
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  if (QUALITY === 'high') {
    const post = createPhotoPass(renderer);
    const raw = renderer.render.bind(renderer);
    renderer.render = (s, c) => (s === scene && renderer.getRenderTarget() === null ? post.render(s, c, performance.now() / 1000) : raw(s, c));
  }
  Object.assign(window.__sandboxArena, { removedLights: removed, adopted: true });
}
