// sandbox/arena_classroom.js — entry facade for realistic 3D arenas (SANDBOX, delegates to arena_core + arena_presets)
import { DESK_W, DESK_L, disposeArena } from './arena_core.js';
import { ARENA_IDS, ARENA_PRESETS } from './arena_presets.js';

export { DESK_W, DESK_L, ARENA_IDS, ARENA_PRESETS, disposeArena };

export function buildRealisticClassroom(renderer, { arenaId = 'A', quality = 'high', animateFan = true } = {}) {
  const preset = ARENA_PRESETS[arenaId] || ARENA_PRESETS.A;
  const built = preset.build(renderer, { quality, animateFan });
  if (quality === 'low') lowShadowCasters(built.root);
  return built;
}

// LOW: the room itself casts no shadows (every receiver still receives). Only the window mask (sun patches
// on the floor) and the pens, which are not part of the arena, stay in the shadow pass. Phone test, Redmi
// Note 6 Pro at pixel ratio 1: shadows on = 15-18 fps, shadows off = 42 fps; the shadow pass redrew all
// ~42k room triangles every frame.
function lowShadowCasters(root) {
  root.traverse((o) => {
    if (o.isMesh && o.name !== 'sunWindowMask') o.castShadow = false;
  });
}
