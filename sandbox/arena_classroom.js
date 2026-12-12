// sandbox/arena_classroom.js — entry facade for realistic 3D arenas (SANDBOX, delegates to arena_core + arena_presets)
import { DESK_W, DESK_L, disposeArena } from './arena_core.js';
import { ARENA_IDS, ARENA_PRESETS } from './arena_presets.js';

export { DESK_W, DESK_L, ARENA_IDS, ARENA_PRESETS, disposeArena };

export function buildRealisticClassroom(renderer, { arenaId = 'A', quality = 'high', animateFan = true } = {}) {
  const preset = ARENA_PRESETS[arenaId] || ARENA_PRESETS.A;
  // LOW never builds the environment map (PMREM), so the renderer is not needed and the build is shorter
  const built = preset.build(quality === 'low' ? null : renderer, { quality, animateFan });
  if (quality === 'low') makePhoneFriendly(built);
  return built;
}

// LOW (phones): no sun and no environment map. Phone BENCH, Redmi Note 6 Pro, pixel ratio 1:
//   sun ON (soft shadow) 15-21 fps | sun OFF 39-52 fps | sun OFF + no env map 60 fps in A, B and D.
// The sun is the only shadow-casting light, so with it off no shadow map is drawn or sampled.
// The pens get a fake blob shadow instead (pen_blob_shadow.js). HIGH is unchanged.
function makePhoneFriendly(built) {
  const setSun = built.setSun;
  setSun(false);                       // also raises the hemisphere light, so the room is not darker
  built.setSun = () => setSun(false);  // the DHOOP button cannot turn it back on in LOW
  if (built.environment && built.environment.dispose) built.environment.dispose();
  built.environment = null;
  built.makeEnvironment = () => null;
  built.lowPhone = true;
}
