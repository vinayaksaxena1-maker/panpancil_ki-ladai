// sandbox/arena_classroom.js — entry facade for realistic 3D arenas (SANDBOX, delegates to arena_core + arena_presets)
import { DESK_W, DESK_L, disposeArena } from './arena_core.js';
import { ARENA_IDS, ARENA_PRESETS } from './arena_presets.js';

export { DESK_W, DESK_L, ARENA_IDS, ARENA_PRESETS, disposeArena };

export function buildRealisticClassroom(renderer, { arenaId = 'A', quality = 'high', animateFan = true } = {}) {
  const preset = ARENA_PRESETS[arenaId] || ARENA_PRESETS.A;
  return preset.build(renderer, { quality, animateFan });
}
