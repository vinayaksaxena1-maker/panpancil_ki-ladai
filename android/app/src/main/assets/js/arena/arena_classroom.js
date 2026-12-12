// js/arena/arena_classroom.js: entry facade for the 5 game arenas (delegates to arena_core + arena_presets). Copied from sandbox/.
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
  brightenDuelDesk(built.duelDesk);
}

// Without the sun the duel desk top is a dark brown, and the dark pens (green Pilot / Apsara) blend into it
// on the phone (Test 4). Give only the desk top a warm self-glow from its own wood texture, so it reads as
// lit wood and the pens stand out; the rest of the room is unchanged. Emissive costs no extra pass.
// (Raising .color barely helped: with the sun off almost no direct light reaches the top.)
const LOW_DESK_GLOW = { r: 1, g: 0.86, b: 0.66, intensity: 1.6 };
function brightenDuelDesk(desk) {
  if (!desk) return;
  const done = new Set();
  desk.traverse((o) => {
    if (!o.isMesh || !Array.isArray(o.material)) return;   // the planks use [topMat, edgeMat]
    const top = o.material[0];
    if (!top || done.has(top) || !top.emissive || !top.map) return;
    done.add(top);
    top.emissive.setRGB(LOW_DESK_GLOW.r, LOW_DESK_GLOW.g, LOW_DESK_GLOW.b);
    top.emissiveMap = top.map;
    top.emissiveIntensity = LOW_DESK_GLOW.intensity;
    top.needsUpdate = true;
  });
}
