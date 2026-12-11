// sandbox/arena_classroom.js — realistic Indian school classroom arena (SANDBOX, not used by the game yet)
//
// Look matched to the user's reference photo (government-school classroom):
//   - yellow lime-washed walls: blotchy, water stains, grime band where bench backs rub, peeling patches,
//     grey cement skirting
//   - green chalkboard in a thin aluminium frame on a black-painted wall panel, on a raised cement platform
//     (teacher's table on it); blue-grey steel door; doorway to a bright corridor; wire-mesh vent window
//   - old dark-brown dual desks (desk + attached bench) on thin painted steel pipes, tops full of chalk
//     scribbles, tic-tac-toe grids, scratches and compass carvings
//   - grey kota-stone floor tiles, dusty
//   - soft overcast daylight (no hard sun beams), soft contact shadows under every desk
// Everything is generated in code (canvas textures, geometry): 100% offline, no image files.
//
// Units: metres. Duel desk top at y = 0 (same as the game). Students face -z (the blackboard).

import * as THREE from 'three';

export const DESK_W = 0.70;
export const DESK_L = 1.00;
const DESK_T = 0.03;
const FLOOR_Y = -0.76;
const CEIL_Y = 2.55;
const ROOM_X = 2.9;
const ROOM_FRONT = -5.3;
const ROOM_BACK = 3.0;
const ROOM_H = CEIL_Y - FLOOR_Y;
const ROOM_D = ROOM_BACK - ROOM_FRONT;
const MID_Z = (ROOM_BACK + ROOM_FRONT) / 2;
const PLATFORM_H = 0.2;
const PLATFORM_D = 1.1;
const PLATFORM_X1 = 1.12;                 // platform runs from the left wall to here (door is right of it)
const BOARD = { x: -0.35, w: 2.6, h: 1.15, y: FLOOR_Y + PLATFORM_H + 1.0 + 0.575 };
const DOOR = { x: 1.78, w: 0.95, h: 2.05 };
const OPENING = { x0: 2.33, x1: 2.86, h: 2.05 };
const LEFT_WINDOWS_Z = [-3.95, -2.05, -0.15, 1.75];
const WIN_W = 1.35, WIN_BOTTOM = 0.25, WIN_TOP = 1.85;

// ---------------------------------------------------------------- noise helpers
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeNoise(seed) {
  const rnd = mulberry32(seed);
  const P = new Float32Array(256 * 256);
  for (let i = 0; i < P.length; i++) P[i] = rnd();
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) * 256, y1 = ((yi + 1) & 255) * 256;
    const a = P[y0 + x0], b = P[y0 + x1], c = P[y1 + x0], d = P[y1 + x1];
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
function fbm(n, x, y, oct = 4) {
  let s = 0, a = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); norm += a; f *= 2.03; a *= 0.5; }
  return s / norm;
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function tex(c, { srgb = false, repeat = null, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = aniso;
  return t;
}
const HAND = '"Segoe Print", "Comic Sans MS", "Bradley Hand", "Chalkboard", cursive';

// ---------------------------------------------------------------- old desk wood
// Dark, dusty, much-used wood. alongX: grain runs along the canvas width.
function oldWoodLayers(w, h, seed, alongX, { tone = 0, pal = null } = {}) {
  const n = makeNoise(seed), n2 = makeNoise(seed + 5), n3 = makeNoise(seed + 9);
  const col = canvas(w, h), rough = canvas(w, h), bump = canvas(w, h);
  const c = col.getContext('2d'), r = rough.getContext('2d'), b = bump.getContext('2d');
  const cI = c.createImageData(w, h), rI = r.createImageData(w, h), bI = b.createImageData(w, h);
  const [D, M, L, G] = pal || [[36 + tone, 23 + tone, 15], [74 + tone, 48 + tone, 30], [112 + tone, 80 + tone, 54], [120, 107, 94]];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = alongX ? x : y, cc = alongX ? y : x;
      const warp = fbm(n, a * 0.0025, cc * 0.012, 3) * 42;
      const gr = 0.5 + 0.5 * Math.sin((cc + warp) * 0.36);
      const late = Math.pow(gr, 8);
      const band = fbm(n2, a * 0.0018, cc * 0.01, 4);
      const fine = n3(a * 0.05, cc * 0.9);
      const t = clamp01(0.45 + (band - 0.5) * 0.95 + (fine - 0.5) * 0.14 - late * 0.22);
      let R = t < 0.5 ? lerp(D[0], M[0], t * 2) : lerp(M[0], L[0], (t - 0.5) * 2);
      let Gc = t < 0.5 ? lerp(D[1], M[1], t * 2) : lerp(M[1], L[1], (t - 0.5) * 2);
      let B = t < 0.5 ? lerp(D[2], M[2], t * 2) : lerp(M[2], L[2], (t - 0.5) * 2);
      // dusty, faded patches (old varnish worn to grey)
      const wv = clamp01((fbm(n3, x * 0.005 + 7, y * 0.005, 3) - 0.42) * 2.2);
      R = lerp(R, G[0], wv * 0.42); Gc = lerp(Gc, G[1], wv * 0.42); B = lerp(B, G[2], wv * 0.42);
      // darker along the edges (hands, grime)
      const ex = Math.min(x, w - 1 - x) / w, ey = Math.min(y, h - 1 - y) / h;
      const e = clamp01(1 - Math.min(ex, ey) * 14);
      R *= 1 - e * 0.28; Gc *= 1 - e * 0.28; B *= 1 - e * 0.28;
      const i = (y * w + x) * 4;
      cI.data[i] = R; cI.data[i + 1] = Gc; cI.data[i + 2] = B; cI.data[i + 3] = 255;
      const rv = 125 + wv * 70 + (fine - 0.5) * 30 - e * 25;
      rI.data[i] = rI.data[i + 1] = rI.data[i + 2] = rv; rI.data[i + 3] = 255;
      const bv = 140 - late * 35 + (fine - 0.5) * 30;
      bI.data[i] = bI.data[i + 1] = bI.data[i + 2] = bv; bI.data[i + 3] = 255;
    }
  }
  c.putImageData(cI, 0, 0); r.putImageData(rI, 0, 0); b.putImageData(bI, 0, 0);
  return { col, rough, bump, c, r, b, w, h };
}

// Scratches, chalk scribbles, carvings and ink: what makes the desks in the photo look used.
function deskGraffiti(L, rnd, ppm, amount = 1) {
  const { c, r, b, w, h } = L;
  const P = (m) => m * ppm;
  // fine scratches
  for (let i = 0; i < 320 * amount; i++) {
    const x = rnd() * w, y = rnd() * h, len = P(0.005 + rnd() * 0.07), a = rnd() * Math.PI;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    const mx = (x + x2) / 2 + (rnd() - 0.5) * len * 0.3, my = (y + y2) / 2 + (rnd() - 0.5) * len * 0.3;
    const draw = (ctx, style, lw) => { ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke(); };
    draw(c, `rgba(205,190,170,${0.05 + rnd() * 0.22})`, 0.6 + rnd() * 0.9);
    draw(r, 'rgba(235,235,235,0.45)', 1.2);
    draw(b, 'rgba(30,30,30,0.5)', 1);
  }
  // chalk
  const chalk = (a) => `rgba(236,234,226,${a})`;
  const words = ['RAHUL', 'SONU', '7-B', 'A+B', 'PK', 'HERO', '2+2=4', 'RAJ', 'JAI HO', 'ROLL 23', 'BOSS', 'N.K.', 'MONU', 'x = 5', 'PINKY', '10/10'];
  const brokenLine = (ctx) => ctx.setLineDash([P(0.004 + rnd() * 0.012), P(0.001 + rnd() * 0.003)]);
  for (let k = 0; k < 9 * amount; k++) {
    const x = rnd() * w, y = rnd() * h, s = P(0.05 + rnd() * 0.06), a = 0.22 + rnd() * 0.4;
    c.save(); c.translate(x, y); c.rotate((rnd() - 0.5) * 1.2);
    c.strokeStyle = chalk(a); c.fillStyle = chalk(a); c.lineWidth = P(0.0025 + rnd() * 0.002); c.lineCap = 'round';
    brokenLine(c);
    const type = rnd();
    if (type < 0.3) {                     // tic-tac-toe
      c.beginPath();
      for (const t of [1 / 3, 2 / 3]) { c.moveTo(t * s, 0); c.lineTo(t * s + (rnd() - 0.5) * 4, s); c.moveTo(0, t * s); c.lineTo(s, t * s + (rnd() - 0.5) * 4); }
      c.stroke();
      for (let cell = 0; cell < 9; cell++) {
        if (rnd() < 0.45) continue;
        const cx = (cell % 3 + 0.5) * s / 3, cy = (Math.floor(cell / 3) + 0.5) * s / 3, q = s * 0.1;
        c.beginPath();
        if (rnd() < 0.5) { c.moveTo(cx - q, cy - q); c.lineTo(cx + q, cy + q); c.moveTo(cx + q, cy - q); c.lineTo(cx - q, cy + q); }
        else c.arc(cx, cy, q, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (type < 0.7) {              // words
      c.setLineDash([]);
      c.font = `${Math.round(P(0.022 + rnd() * 0.02))}px ${HAND}`;
      c.fillText(words[Math.floor(rnd() * words.length)], 0, 0);
    } else if (type < 0.85) {             // scribble
      c.beginPath(); c.moveTo(0, 0);
      for (let j = 0; j < 10; j++) c.lineTo((rnd() - 0.3) * s, (rnd() - 0.5) * s * 0.5);
      c.stroke();
    } else {                              // heart
      c.beginPath();
      c.moveTo(0, s * 0.3); c.bezierCurveTo(-s * 0.4, 0, -s * 0.2, -s * 0.3, 0, -s * 0.08); c.bezierCurveTo(s * 0.2, -s * 0.3, s * 0.4, 0, 0, s * 0.3);
      c.stroke();
    }
    c.restore();
  }
  c.setLineDash([]);
  // compass carvings (dark grooves, rough, deep)
  const carveWords = ['SONU', 'RAJ', '2019', 'AK', 'M+P', 'VIKKY'];
  for (let k = 0; k < 3 * amount; k++) {
    const x = rnd() * w * 0.8 + w * 0.05, y = rnd() * h * 0.8 + h * 0.1, rot = (rnd() - 0.5) * 1.4, txt = carveWords[Math.floor(rnd() * carveWords.length)];
    const size = Math.round(P(0.02 + rnd() * 0.015));
    for (const [ctx, style, lw] of [[c, 'rgba(22,12,6,0.8)', P(0.0015)], [r, 'rgba(240,240,240,0.9)', P(0.002)], [b, 'rgba(0,0,0,0.95)', P(0.002)]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `700 ${size}px serif`; ctx.lineWidth = lw; ctx.strokeStyle = style; ctx.strokeText(txt, 0, 0); ctx.restore();
    }
  }
  // ink stains
  for (let k = 0; k < 2 * amount; k++) {
    const x = rnd() * w, y = rnd() * h, rad = P(0.01 + rnd() * 0.02);
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(12,14,36,0.8)'); g.addColorStop(1, 'rgba(12,14,36,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
  }
}

// The duel desk top from the reference: three wide flat-sawn planks, honey-brown wood gone grey at the
// edges, dark cathedral grain, raised weathered grain (bump), blue ink dots, nail heads, the chalk box.
// Canvas top = far end of the desk. Plank gaps are real geometry (see the duel desk below).
function weatheredTopTextures() {
  const W = 840, H = 1200, ppm = 1200, planks = 3, pw = W / planks;
  const rnd = mulberry32(55);
  const col = canvas(W, H), rough = canvas(W, H), bump = canvas(W, H);
  const c = col.getContext('2d'), r = rough.getContext('2d'), b = bump.getContext('2d');
  // Same old-desk wood as the class benches (straight grain, faded grey patches, grimy edges), one
  // board per plank with its own seed and tone, so the duel desk matches the room.
  for (let p = 0; p < planks; p++) {
    const t = [2, -3, 5][p];
    const L = oldWoodLayers(Math.round(pw), H, 71 + p * 13, false, { pal: [[64 + t, 40 + t, 24], [112 + t, 76 + t, 46], [156 + t, 116 + t, 76], [150, 138, 122]] });
    const x0 = Math.round(p * pw);
    c.drawImage(L.col, x0, 0); r.drawImage(L.rough, x0, 0); b.drawImage(L.bump, x0, 0);
  }
  // plank seams: dark grime line + deep groove in the bump map
  for (let p = 1; p < planks; p++) {
    const x = p * pw;
    const g = c.createLinearGradient(x - 10, 0, x + 10, 0);
    g.addColorStop(0, 'rgba(20,12,6,0)'); g.addColorStop(0.5, 'rgba(20,12,6,0.55)'); g.addColorStop(1, 'rgba(20,12,6,0)');
    c.fillStyle = g; c.fillRect(x - 10, 0, 20, H);
    b.fillStyle = 'rgba(0,0,0,0.8)'; b.fillRect(x - 3, 0, 6, H);
  }
  // the same use marks as the benches: scratches, chalk games and words, compass carvings, ink
  deskGraffiti({ c, r, b, w: W, h: H }, mulberry32(91), ppm * 0.75, 0.9);
  // dirt blotches and water rings
  for (let i = 0; i < 12; i++) {
    const x = rnd() * W, y = rnd() * H, rad = 20 + rnd() * 70;
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    const a = 0.08 + rnd() * 0.14;
    g.addColorStop(0, `rgba(38,24,12,${a})`); g.addColorStop(1, 'rgba(38,24,12,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
  }
  for (let i = 0; i < 3; i++) {
    const x = 120 + rnd() * (W - 240), y = 150 + rnd() * (H - 300), rad = 28 + rnd() * 10;
    c.strokeStyle = 'rgba(40,26,14,0.22)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2 * (0.7 + rnd() * 0.3)); c.stroke();
  }
  // scratches: light ones (fresh) and dark ones (dirt-filled)
  for (let i = 0; i < 160; i++) {
    const x = rnd() * W, y = rnd() * H, len = 8 + rnd() * 80, a = rnd() < 0.6 ? Math.PI / 2 + (rnd() - 0.5) * 0.5 : rnd() * Math.PI;
    c.strokeStyle = rnd() < 0.6 ? `rgba(215,195,168,${0.06 + rnd() * 0.18})` : `rgba(36,24,14,${0.1 + rnd() * 0.2})`; c.lineWidth = 0.6 + rnd() * 0.9;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
    b.strokeStyle = 'rgba(40,40,40,0.5)'; b.lineWidth = 1; b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); b.stroke();
  }
  // blue ink dots and splashes
  for (let i = 0; i < 16; i++) {
    const x = rnd() * W, y = rnd() * H, rad = 2 + rnd() * rnd() * 14;
    c.fillStyle = `rgba(${18 + rnd() * 20},${26 + rnd() * 20},${70 + rnd() * 50},${0.55 + rnd() * 0.35})`;
    c.beginPath(); c.ellipse(x, y, rad, rad * (0.6 + rnd() * 0.5), rnd() * 3, 0, Math.PI * 2); c.fill();
  }
  // pen / pencil writing
  c.fillStyle = 'rgba(22,22,36,0.8)'; c.font = `48px ${HAND}`;
  c.save(); c.translate(150, 830); c.rotate(-0.08); c.fillText('1+3', 0, 0); c.restore();
  c.save(); c.translate(560, 300); c.rotate(0.1); c.font = `26px ${HAND}`; c.fillText('A+B', 0, 0); c.restore();
  c.strokeStyle = 'rgba(25,25,40,0.5)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(600, 560); for (let k = 0; k < 8; k++) c.lineTo(600 + k * 9, 560 + (k % 2) * 10); c.stroke();
  // nail heads near the plank ends
  for (let p = 0; p < planks; p++) for (const yy of [26, H - 26]) for (const dx of [-0.25, 0.25]) {
    const x = (p + 0.5 + dx) * pw, y = yy + (rnd() - 0.5) * 6;
    const g = c.createRadialGradient(x, y, 0, x, y, 7);
    g.addColorStop(0, 'rgba(30,26,22,0.95)'); g.addColorStop(0.6, 'rgba(60,50,40,0.6)'); g.addColorStop(1, 'rgba(60,50,40,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill();
    b.fillStyle = 'rgba(0,0,0,0.9)'; b.beginPath(); b.arc(x, y, 3.5, 0, Math.PI * 2); b.fill();
  }
  // the chalk playing box: thick, soft, a bit smudged
  const m = 46;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [lw, a] of [[24, 0.06], [14, 0.15], [8, 0.36], [4, 0.26]]) {
    c.strokeStyle = `rgba(226,222,210,${a})`; c.lineWidth = lw;
    c.beginPath();
    const pts = [[m, m], [W - m, m + 4], [W - m - 3, H - m], [m + 2, H - m - 3], [m, m]];
    for (let k = 0; k < 4; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      for (let s = 0; s <= 50; s++) {
        const t = s / 50, jx = (rnd() - 0.5) * 2, jy = (rnd() - 0.5) * 2;
        if (s === 0 && k === 0) c.moveTo(x0, y0); else c.lineTo(lerp(x0, x1, t) + jx, lerp(y0, y1, t) + jy);
      }
    }
    c.stroke();
  }
  c.restore();
  r.strokeStyle = 'rgba(255,255,255,1)'; r.lineWidth = 9; r.strokeRect(m, m, W - 2 * m, H - 2 * m);
  return { map: tex(col, { srgb: true, aniso: 16 }), roughnessMap: tex(rough, { aniso: 16 }), bumpMap: tex(bump, { aniso: 16 }) };
}

function benchDeskTextures(seed) {
  const W = 880, H = 336, ppm = 800;        // 1.10 m x 0.42 m
  const t = (seed % 3) * 5;
  const L = oldWoodLayers(W, H, seed, true, { pal: [[64 + t, 40 + t, 24], [112 + t, 76 + t, 46], [156 + t, 116 + t, 76], [150, 138, 122]] });
  deskGraffiti(L, mulberry32(seed * 7), ppm, 1.1);
  return { map: tex(L.col, { srgb: true }), roughnessMap: tex(L.rough), bumpMap: tex(L.bump) };
}

// ---------------------------------------------------------------- walls, floor, board, door
// One canvas per wall (no tiling), so stains, grime and peeling never repeat.
function wallLayer(seed, widthM, ppm, base = [218, 200, 150]) {
  const W = Math.round(widthM * ppm), H = Math.round(ROOM_H * ppm);
  const n1 = makeNoise(seed), n2 = makeNoise(seed + 1), n3 = makeNoise(seed + 2), n4 = makeNoise(seed + 3);
  const cv = canvas(W, H), ctx = cv.getContext('2d'), I = ctx.createImageData(W, H), d = I.data;
  const s = 100 / ppm; // noise coordinates in centimetres
  for (let y = 0; y < H; y++) {
    const hm = ROOM_H - y / ppm;
    const band = smooth(0.5, 0.7, hm) * (1 - smooth(1.0, 1.3, hm));
    const low = 1 - smooth(0.12, 0.6, hm);
    const top = smooth(ROOM_H - 0.5, ROOM_H, hm);
    for (let x = 0; x < W; x++) {
      const X = x * s, Y = y * s;
      const mott = fbm(n1, X * 0.05, Y * 0.05, 4);
      const stain = fbm(n2, X * 0.011, Y * 0.018, 4);
      const streak = n3(X * 0.3, Y * 0.01);
      const k = 0.93 + (mott - 0.5) * 0.24;
      let r = base[0] * k, g = base[1] * k, b = base[2] * k;
      const st = clamp01((stain - 0.56) * 3.2);
      r -= st * 40; g -= st * 42; b -= st * 30;
      const dr = clamp01((streak - 0.6) * 3) * smooth(0.8, 2.0, hm) * 0.6;
      r -= dr * 22; g -= dr * 22; b -= dr * 16;
      const grime = band * (0.08 + 0.14 * mott) + low * 0.2 + top * 0.1;
      r *= 1 - grime; g *= 1 - grime * 1.05; b *= 1 - grime * 1.12;
      const pe = fbm(n4, X * 0.03, Y * 0.03, 4);
      if (pe > 0.755) { const e = clamp01((pe - 0.755) * 30); r = lerp(r, 172, e); g = lerp(g, 166, e); b = lerp(b, 154, e); }
      else if (pe > 0.73) { const e = (pe - 0.73) / 0.025; r *= 1 - 0.22 * e; g *= 1 - 0.22 * e; b *= 1 - 0.22 * e; }
      if (hm < 0.12) { const k2 = 0.86 + (mott - 0.5) * 0.2; r = 112 * k2; g = 109 * k2; b = 102 * k2; }
      const i = (y * W + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  ctx.putImageData(I, 0, 0);
  const rnd = mulberry32(seed * 13);
  // scuffs and the odd red mark
  for (let i = 0; i < 40; i++) {
    const x = rnd() * W, y = H - (0.3 + rnd() * 1.1) * ppm;
    ctx.strokeStyle = `rgba(60,48,32,${0.08 + rnd() * 0.15})`; ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 0.15 * ppm, y + (rnd() - 0.5) * 0.05 * ppm); ctx.stroke();
  }
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = `rgba(190,40,40,${0.35 + rnd() * 0.3})`;
    const x = rnd() * W, y = H - (1.0 + rnd() * 0.8) * ppm;
    ctx.fillRect(x, y, 0.015 * ppm, 0.04 * ppm);
  }
  return { cv, ctx, W, H, ppm, py: (worldY) => (CEIL_Y - worldY) * ppm };
}

function frontWallTexture() {
  const L = wallLayer(41, ROOM_X * 2, 150);
  const { ctx, ppm } = L;
  const px = (x) => (x + ROOM_X) * ppm;
  const x0 = Math.round(px(BOARD.x - BOARD.w / 2)), x1 = Math.round(px(BOARD.x + BOARD.w / 2));
  const y1 = Math.round(L.py(BOARD.y - BOARD.h / 2 - 0.2)), w = x1 - x0;
  // chalk dust under the board
  const g = ctx.createLinearGradient(0, y1 - 0.25 * ppm, 0, y1);
  g.addColorStop(0, 'rgba(230,230,225,0)'); g.addColorStop(1, 'rgba(230,230,225,0.18)');
  ctx.fillStyle = g; ctx.fillRect(x0, y1 - 0.25 * ppm, w, 0.25 * ppm);
  // hand grime beside the door and the doorway
  for (const a of [DOOR.x - DOOR.w / 2, OPENING.x0]) {
    const gx = ctx.createLinearGradient(px(a) - 0.12 * ppm, 0, px(a), 0);
    gx.addColorStop(0, 'rgba(60,48,30,0)'); gx.addColorStop(1, 'rgba(60,48,30,0.35)');
    ctx.fillStyle = gx; ctx.fillRect(px(a) - 0.12 * ppm, L.py(FLOOR_Y + 1.9), 0.12 * ppm, 1.9 * ppm);
  }
  return tex(L.cv, { srgb: true, aniso: 8 });
}

function floorTextures() {
  const ppm = 150, W = Math.round(ROOM_X * 2 * ppm), H = Math.round(ROOM_D * ppm), slab = 1.2;
  const n = makeNoise(3), n2 = makeNoise(4), n3 = makeNoise(5);
  const col = canvas(W, H), rough = canvas(W, H);
  const c = col.getContext('2d'), r = rough.getContext('2d');
  const cI = c.createImageData(W, H), rI = r.createImageData(W, H);
  const hash = (a, b) => { const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };
  for (let y = 0; y < H; y++) {
    const wz = y / ppm;
    for (let x = 0; x < W; x++) {
      const wx = x / ppm;
      const tx = Math.floor(wx / slab), tz = Math.floor(wz / slab);
      const fx = wx / slab - tx, fz = wz / slab - tz;
      const shade = 0.96 + hash(tx, tz) * 0.06;
      const mott = fbm(n, wx * 3, wz * 3, 4);
      const fine = n2(wx * 60, wz * 60);
      const dirt = clamp01((fbm(n3, wx * 1.2, wz * 1.2, 3) - 0.5) * 2.5);
      const wallD = Math.min(wx, ROOM_X * 2 - wx, wz, ROOM_D - wz);
      const edge = 1 - smooth(0.0, 0.5, wallD);
      const k = shade * (0.93 + (mott - 0.5) * 0.2 + (fine - 0.5) * 0.05) * (1 - dirt * 0.1 - edge * 0.2);
      let R = 108 * k, G = 110 * k, B = 108 * k;
      const joint = Math.min(fx, 1 - fx, fz, 1 - fz) * slab;
      if (joint < 0.0025) { R *= 0.8; G *= 0.8; B *= 0.8; }
      const i = (y * W + x) * 4;
      cI.data[i] = R; cI.data[i + 1] = G; cI.data[i + 2] = B; cI.data[i + 3] = 255;
      const rv = 135 + mott * 50 + dirt * 60 + edge * 40;      // smooth, slightly polished by feet in the aisles
      rI.data[i] = rI.data[i + 1] = rI.data[i + 2] = rv; rI.data[i + 3] = 255;
    }
  }
  c.putImageData(cI, 0, 0); r.putImageData(rI, 0, 0);
  const rnd = mulberry32(31);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = rnd() * H;
    c.fillStyle = `rgba(${rnd() < 0.5 ? '80,74,66' : '170,168,160'},${0.03 + rnd() * 0.05})`;
    c.beginPath(); c.ellipse(x, y, 0.05 * ppm, 0.11 * ppm, rnd() * Math.PI, 0, Math.PI * 2); c.fill();
  }
  return { map: tex(col, { srgb: true, aniso: 16 }), roughnessMap: tex(rough, { aniso: 16 }) };
}

function plainPlaster(seed, base, size = 256) {
  const n = makeNoise(seed);
  const col = canvas(size, size), ctx = col.getContext('2d'), I = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size, fy = y / size, sc = 0.03;
    const f = fbm(n, x * sc, y * sc, 4) * (1 - fx) * (1 - fy) + fbm(n, (x - size) * sc, y * sc, 4) * fx * (1 - fy)
      + fbm(n, x * sc, (y - size) * sc, 4) * (1 - fx) * fy + fbm(n, (x - size) * sc, (y - size) * sc, 4) * fx * fy;
    const k = 0.9 + (f - 0.5) * 0.25, i = (y * size + x) * 4;
    I.data[i] = base[0] * k; I.data[i + 1] = base[1] * k; I.data[i + 2] = base[2] * k; I.data[i + 3] = 255;
  }
  ctx.putImageData(I, 0, 0);
  return col;
}

function blackboardTexture() {
  const W = 1200, H = 600, n = makeNoise(31), rnd = mulberry32(8);
  const col = canvas(W, H), c = col.getContext('2d');
  const I = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = fbm(n, x * 0.006, y * 0.008, 4), i = (y * W + x) * 4;
    I.data[i] = 40 + f * 16; I.data[i + 1] = 84 + f * 22; I.data[i + 2] = 64 + f * 16; I.data[i + 3] = 255;
  }
  c.putImageData(I, 0, 0);
  // duster swirls (big faint arcs), like the photo
  for (let i = 0; i < 60; i++) {
    const x = rnd() * W, y = rnd() * H, rad = 60 + rnd() * 220;
    c.strokeStyle = `rgba(205,220,210,${0.025 + rnd() * 0.05})`; c.lineWidth = 18 + rnd() * 40;
    c.beginPath(); c.arc(x, y, rad, rnd() * 6, rnd() * 6 + 1 + rnd() * 2); c.stroke();
  }
  c.fillStyle = 'rgba(220,230,222,0.06)'; c.font = `60px ${HAND}`;
  c.fillText('Q. 1  Explain', 260, 200); c.fillText('photosynthesis', 300, 290);
  // the little attendance table top-left
  c.strokeStyle = 'rgba(240,240,232,0.75)'; c.lineWidth = 3;
  c.strokeRect(20, 18, 120, 230); c.beginPath(); for (let k = 1; k < 5; k++) { c.moveTo(20, 18 + k * 46); c.lineTo(140, 18 + k * 46); } c.stroke();
  c.fillStyle = 'rgba(240,240,232,0.7)'; c.font = `22px ${HAND}`;
  ['Date', 'कक्षा 7', 'कुल 42', 'उप. 38', 'अनु. 4'].forEach((t, k) => c.fillText(t, 28, 50 + k * 46));
  const g = c.createLinearGradient(0, H - 70, 0, H);
  g.addColorStop(0, 'rgba(230,235,230,0)'); g.addColorStop(1, 'rgba(230,235,230,0.22)');
  c.fillStyle = g; c.fillRect(0, H - 70, W, 70);
  return tex(col, { srgb: true });
}

function doorTexture() {
  const W = 380, H = 820, n = makeNoise(61), rnd = mulberry32(3);
  const col = canvas(W, H), c = col.getContext('2d'), I = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = fbm(n, x * 0.02, y * 0.02, 4), rust = clamp01((fbm(n, x * 0.05 + 30, y * 0.05, 3) - 0.62) * 4) * smooth(0.75, 1, y / H);
    const i = (y * W + x) * 4;
    I.data[i] = lerp(50 + f * 18, 110, rust); I.data[i + 1] = lerp(72 + f * 18, 70, rust); I.data[i + 2] = lerp(84 + f * 18, 45, rust); I.data[i + 3] = 255;
  }
  c.putImageData(I, 0, 0);
  c.strokeStyle = 'rgba(20,28,32,0.8)'; c.lineWidth = 3;
  c.strokeRect(8, 8, W - 16, H - 16); c.beginPath(); c.moveTo(8, H * 0.47); c.lineTo(W - 8, H * 0.47); c.stroke();
  c.strokeStyle = 'rgba(150,170,175,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(8, H * 0.47 + 3); c.lineTo(W - 8, H * 0.47 + 3); c.stroke();
  for (let i = 0; i < 160; i++) {
    const x = rnd() * W, y = rnd() * H, a = rnd() * Math.PI, len = 4 + rnd() * 30;
    c.strokeStyle = `rgba(170,185,190,${0.08 + rnd() * 0.2})`; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
  }
  c.fillStyle = 'rgba(225,228,225,0.3)'; c.font = `26px ${HAND}`;
  c.fillText('7-B', 120, 300); c.fillText('NO ENTRY', 90, 560);
  return tex(col, { srgb: true });
}

function corridorTexture() {
  const W = 256, H = 512, col = canvas(W, H), c = col.getContext('2d');
  c.fillStyle = '#efece4'; c.fillRect(0, 0, W, H);
  const ty = H * 0.42;
  c.fillStyle = '#e6e6e2'; c.fillRect(0, ty, W, H - ty);
  c.strokeStyle = 'rgba(150,150,150,0.6)'; c.lineWidth = 2;
  for (let y = ty; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (let x = 0; x < W; x += 32) { c.beginPath(); c.moveTo(x, ty); c.lineTo(x, H); c.stroke(); }
  c.fillStyle = '#9a9a96'; c.fillRect(0, H * 0.9, W, H * 0.1);
  return tex(col, { srgb: true });
}

function grillTexture() {
  const W = 512, H = 256, col = canvas(W, H), c = col.getContext('2d');
  c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(40,40,40,0.85)'; c.lineWidth = 2;
  for (let k = -H; k < W; k += 16) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + H, H); c.stroke(); c.beginPath(); c.moveTo(k + H, 0); c.lineTo(k, H); c.stroke(); }
  c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
  return tex(col, { srgb: true });
}

function outsideTexture() {
  const W = 256, H = 256, n = makeNoise(77), col = canvas(W, H), c = col.getContext('2d');
  const I = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = fbm(n, x * 0.025, y * 0.025, 4);
    const tree = clamp01((f - 0.42) * 4) * clamp01((y / H - 0.25) * 2.2);
    const i = (y * W + x) * 4;
    I.data[i] = lerp(250, 120, tree); I.data[i + 1] = lerp(248, 150, tree); I.data[i + 2] = lerp(240, 95, tree); I.data[i + 3] = 255;
  }
  c.putImageData(I, 0, 0);
  return tex(col, { srgb: true });
}

function blobTexture() {
  const c = canvas(128, 128), ctx = c.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 128, 128);
  ctx.filter = 'blur(14px)'; ctx.fillStyle = '#fff'; ctx.fillRect(30, 30, 68, 68); ctx.filter = 'none';
  return tex(c);
}
function edgeGradientTexture() {
  const c = canvas(4, 64), ctx = c.getContext('2d'), g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#000'); g.addColorStop(1, '#fff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 4, 64);
  return tex(c);
}
function softDotTexture() {
  const c = canvas(64, 64), ctx = c.getContext('2d'), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  return tex(c);
}

// ---------------------------------------------------------------- geometry helpers
// Rounded, bevelled slab (w along x, d along z, h along y), centred. Cap UVs are in metres.
function roundedSlab(w, d, h, r = 0.01, bevel = 0.003) {
  const s = new THREE.Shape(), x0 = -w / 2, y0 = -d / 2;
  r = Math.max(0.0005, Math.min(r, w / 2 - 0.001, d / 2 - 0.001));
  bevel = Math.min(bevel, h * 0.3, w * 0.2, d * 0.2);
  s.moveTo(x0 + r, y0);
  s.lineTo(x0 + w - r, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  s.lineTo(x0 + w, y0 + d - r); s.quadraticCurveTo(x0 + w, y0 + d, x0 + w - r, y0 + d);
  s.lineTo(x0 + r, y0 + d); s.quadraticCurveTo(x0, y0 + d, x0, y0 + d - r);
  s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  const depth = Math.max(0.0005, h - 2 * bevel);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -depth / 2, 0);
  g.computeVertexNormals();
  return g;
}
function pipeGeo(a, b, r = 0.012) {
  const d = b.clone().sub(a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 8, 1);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function M4(x, y, z, rx = 0, ry = 0, rz = 0) {
  return new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));
}
function mergeGeos(list) {
  let n = 0;
  for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of list) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.computeBoundingSphere();
  return out;
}
// Collects many small parts per material and turns them into one mesh each: few draw calls on phones.
class Batch {
  constructor() { this.map = new Map(); }
  add(mat, geo, matrix = null) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (geo.index) geo.dispose();
    if (matrix) g.applyMatrix4(matrix);
    if (!this.map.has(mat)) this.map.set(mat, []);
    this.map.get(mat).push(g);
  }
  build(parent, { cast = true, receive = true } = {}) {
    for (const [mat, list] of this.map) {
      const m = new THREE.Mesh(mergeGeos(list), mat);
      m.castShadow = cast; m.receiveShadow = receive;
      parent.add(m);
    }
    this.map.clear();
  }
}

// ---------------------------------------------------------------- environment (reflections + soft bounce)
function buildEnvironment(renderer) {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(ROOM_X * 2, ROOM_H, ROOM_D), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.26, 0.22, 0.15), side: THREE.BackSide }));
  room.position.set(0, (CEIL_Y + FLOOR_Y) / 2, MID_Z); env.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_X * 2, ROOM_D), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.11, 0.11, 0.1) }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y + 0.01, MID_Z); env.add(floor);
  const bright = (w, h, k, x, y, z, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.97, 0.9).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.y = ry; env.add(m);
  };
  LEFT_WINDOWS_Z.forEach((z) => bright(WIN_W, WIN_TOP - WIN_BOTTOM, 6, -ROOM_X + 0.05, (WIN_TOP + WIN_BOTTOM) / 2, z, Math.PI / 2));
  bright(OPENING.x1 - OPENING.x0, OPENING.h, 5, (OPENING.x0 + OPENING.x1) / 2, FLOOR_Y + OPENING.h / 2, ROOM_FRONT + 0.05, 0);
  bright(1.1, 0.7, 4, ROOM_X - 0.05, 1.85, -4.0, -Math.PI / 2);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.04);
  pmrem.dispose();
  return rt.texture;
}

// ---------------------------------------------------------------- the classroom
export function buildRealisticClassroom(renderer, { quality = 'high', animateFan = true } = {}) {
  const hi = quality === 'high';
  const root = new THREE.Group();
  const updaters = [];

  // ---- materials
  const benchTopMats = [11, 23].map((seed) => {
    const t = benchDeskTextures(seed);
    for (const k of ['map', 'roughnessMap', 'bumpMap']) { t[k].repeat.set(1 / 1.1, 1 / 0.42); t[k].offset.set(0.5, 0.5); }
    return new THREE.MeshStandardMaterial({ ...t, bumpScale: 0.001, roughness: 1, envMapIntensity: 0.7 });
  });
  const panelL = oldWoodLayers(512, 256, 5, true, { tone: -4 });
  const panelMat = new THREE.MeshStandardMaterial({
    map: tex(panelL.col, { srgb: true, repeat: [1.6, 3] }), roughnessMap: tex(panelL.rough, { repeat: [1.6, 3] }),
    roughness: 1, envMapIntensity: 0.6
  });
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x3a3c3f, roughness: 0.55, metalness: 0.45, envMapIntensity: 0.8 });
  const floorMat = new THREE.MeshStandardMaterial({ ...floorTextures(), roughness: 1, envMapIntensity: 0.7 });
  const cementMat = new THREE.MeshStandardMaterial({ map: tex(plainPlaster(17, [150, 148, 142]), { srgb: true, repeat: [6, 2] }), roughness: 0.9, envMapIntensity: 0.5 });
  const ceilMat = new THREE.MeshStandardMaterial({ map: tex(plainPlaster(14, [232, 226, 206]), { srgb: true, repeat: [8, 10] }), roughness: 1, envMapIntensity: 0.6, emissive: 0x2c2820 }); // lit only by bounce light in reality
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe2e0da, roughness: 0.5 });

  // ---- room shell
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_X * 2, ROOM_D), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y, MID_Z); floor.receiveShadow = true; root.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_X * 2, ROOM_D), ceilMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CEIL_Y, MID_Z); root.add(ceil);
  const wallMesh = (map, w, x, z, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, ROOM_H), new THREE.MeshStandardMaterial({ map, roughness: 0.95, envMapIntensity: 0.5 }));
    m.position.set(x, FLOOR_Y + ROOM_H / 2, z); m.rotation.y = ry; m.receiveShadow = true; root.add(m);
    m.castShadow = Math.abs(z - ROOM_FRONT) < 0.01;
    return m;
  };
  wallMesh(frontWallTexture(), ROOM_X * 2, 0, ROOM_FRONT, 0);
  wallMesh(tex(wallLayer(42, ROOM_D, 100).cv, { srgb: true }), ROOM_D, -ROOM_X, MID_Z, Math.PI / 2);
  wallMesh(tex(wallLayer(43, ROOM_D, 100).cv, { srgb: true }), ROOM_D, ROOM_X, MID_Z, -Math.PI / 2);
  wallMesh(tex(wallLayer(44, ROOM_X * 2, 60).cv, { srgb: true }), ROOM_X * 2, 0, ROOM_BACK, Math.PI);

  // ---- teacher's platform
  const platW = PLATFORM_X1 + ROOM_X;
  const plat = new THREE.Mesh(new THREE.BoxGeometry(platW, PLATFORM_H, PLATFORM_D), cementMat);
  plat.position.set(-ROOM_X + platW / 2, FLOOR_Y + PLATFORM_H / 2, ROOM_FRONT + PLATFORM_D / 2);
  plat.castShadow = plat.receiveShadow = true; root.add(plat);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(platW, 0.025, 0.03), new THREE.MeshStandardMaterial({ color: 0x6f6c66, roughness: 0.7 }));
  lip.position.set(plat.position.x, FLOOR_Y + PLATFORM_H - 0.012, ROOM_FRONT + PLATFORM_D - 0.012); root.add(lip);

  // ---- blackboard (thin aluminium frame)
  const board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshStandardMaterial({ map: blackboardTexture(), roughness: 0.88, envMapIntensity: 0.4 }));
  board.position.set(BOARD.x, BOARD.y, ROOM_FRONT + 0.02); board.receiveShadow = true; root.add(board);
  const alu = new THREE.MeshStandardMaterial({ color: 0xc9cbc8, roughness: 0.35, metalness: 0.8, envMapIntensity: 1 });
  const fb = new Batch();
  for (const [w, h, x, y] of [[BOARD.w + 0.04, 0.02, 0, BOARD.h / 2], [BOARD.w + 0.04, 0.02, 0, -BOARD.h / 2], [0.02, BOARD.h, -BOARD.w / 2, 0], [0.02, BOARD.h, BOARD.w / 2, 0]]) {
    fb.add(alu, new THREE.BoxGeometry(w, h, 0.02), M4(BOARD.x + x, BOARD.y + y, ROOM_FRONT + 0.025));
  }
  fb.build(root, { cast: false });

  // ---- steel door, doorway to the corridor, wire-mesh vent on the right wall
  const door = new THREE.Mesh(new THREE.BoxGeometry(DOOR.w, DOOR.h, 0.035), new THREE.MeshStandardMaterial({ map: doorTexture(), roughness: 0.6, metalness: 0.35, envMapIntensity: 0.7 }));
  door.position.set(DOOR.x, FLOOR_Y + DOOR.h / 2, ROOM_FRONT + 0.03); door.castShadow = door.receiveShadow = true; root.add(door);
  const steel = new THREE.MeshStandardMaterial({ color: 0x2e3a40, roughness: 0.5, metalness: 0.6 });
  const db = new Batch();
  db.add(steel, new THREE.BoxGeometry(0.05, DOOR.h + 0.05, 0.06), M4(DOOR.x - DOOR.w / 2 - 0.025, FLOOR_Y + DOOR.h / 2, ROOM_FRONT + 0.03));
  db.add(steel, new THREE.BoxGeometry(0.05, DOOR.h + 0.05, 0.06), M4(OPENING.x0 - 0.04, FLOOR_Y + DOOR.h / 2, ROOM_FRONT + 0.03));
  db.add(steel, new THREE.BoxGeometry(OPENING.x0 - DOOR.x + DOOR.w / 2 + 0.05, 0.05, 0.06), M4((DOOR.x - DOOR.w / 2 + OPENING.x0) / 2, FLOOR_Y + DOOR.h + 0.025, ROOM_FRONT + 0.03));
  db.add(steel, new THREE.BoxGeometry(0.16, 0.025, 0.03), M4(DOOR.x - DOOR.w / 2 + 0.16, FLOOR_Y + 1.02, ROOM_FRONT + 0.06));
  db.add(steel, new THREE.BoxGeometry(0.03, 0.06, 0.04), M4(DOOR.x - DOOR.w / 2 + 0.25, FLOOR_Y + 1.02, ROOM_FRONT + 0.06));
  db.build(root);
  const corridor = new THREE.Mesh(new THREE.PlaneGeometry(OPENING.x1 - OPENING.x0, OPENING.h), new THREE.MeshBasicMaterial({ map: corridorTexture(), color: new THREE.Color(1.05, 1.05, 1.02) }));
  corridor.position.set((OPENING.x0 + OPENING.x1) / 2, FLOOR_Y + OPENING.h / 2, ROOM_FRONT + 0.006); root.add(corridor);
  const vent = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshBasicMaterial({ map: grillTexture(), color: new THREE.Color(1.1, 1.1, 1.08) }));
  vent.position.set(ROOM_X - 0.006, 1.85, -4.0); vent.rotation.y = -Math.PI / 2; root.add(vent);

  // ---- left-wall windows (the daylight source): painted steel frames + vertical bars
  const outsideMat = new THREE.MeshBasicMaterial({ map: outsideTexture(), color: new THREE.Color(1.5, 1.48, 1.4) });
  const winH = WIN_TOP - WIN_BOTTOM, winY = (WIN_TOP + WIN_BOTTOM) / 2;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3f5a56, roughness: 0.6, metalness: 0.3 });
  const wb = new Batch();
  for (const z of LEFT_WINDOWS_Z) {
    const view = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W, winH), outsideMat);
    view.position.set(-ROOM_X + 0.004, winY, z); view.rotation.y = Math.PI / 2; root.add(view);
    for (const p of [[0.06, 0.05, WIN_W + 0.1, winY + winH / 2, z], [0.06, 0.05, WIN_W + 0.1, winY - winH / 2, z], [0.06, winH, 0.05, winY, z - WIN_W / 2], [0.06, winH, 0.05, winY, z + WIN_W / 2], [0.05, winH, 0.03, winY, z], [0.05, 0.03, WIN_W, winY + winH * 0.18, z]]) {
      wb.add(frameMat, new THREE.BoxGeometry(p[0], p[1], p[2]), M4(-ROOM_X + 0.03, p[3], p[4]));
    }
    for (let i = 1; i <= 7; i++) wb.add(pipeMat, pipeGeo(V(-ROOM_X + 0.05, WIN_BOTTOM, z - WIN_W / 2 + i * WIN_W / 8), V(-ROOM_X + 0.05, WIN_TOP, z - WIN_W / 2 + i * WIN_W / 8), 0.007));
    wb.add(cementMat, new THREE.BoxGeometry(0.14, 0.03, WIN_W + 0.14), M4(-ROOM_X + 0.07, WIN_BOTTOM - 0.02, z));
  }
  wb.build(root);

  // ---- furniture: dual desks (desk + attached bench) on steel pipes
  const furn = new Batch(), blobs = new Batch();
  const blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: blobTexture(), transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const blob = (x, z, w, d, ry = 0, y = FLOOR_Y + 0.002) => {
    const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
    blobs.add(blobMat, g, M4(x, y, z, 0, ry, 0));
  };
  let deskCount = 0;
  const dualDesk = (x, z, ry = 0) => {
    const P = M4(x, -0.04, z, 0, ry, 0);
    const ly = FLOOR_Y + 0.04;           // local floor
    const at = (geo, mat, m) => furn.add(mat, geo, P.clone().multiply(m));
    at(roundedSlab(1.1, 0.42, 0.03, 0.012, 0.003), benchTopMats[deskCount++ % 2], M4(0, -0.015, 0, 0.06, 0, 0));
    at(roundedSlab(1.06, 0.018, 0.22, 0.004, 0.002), panelMat, M4(0, -0.15, -0.19));
    at(roundedSlab(1.02, 0.3, 0.012, 0.004, 0.002), panelMat, M4(0, -0.2, -0.03));
    for (const sx of [-0.52, 0.52]) at(roundedSlab(0.014, 0.36, 0.18, 0.003, 0.002), panelMat, M4(sx, -0.13, -0.02));
    at(roundedSlab(1.1, 0.27, 0.03, 0.01, 0.003), panelMat, M4(0, ly + 0.43, 0.6));
    at(roundedSlab(1.1, 0.022, 0.11, 0.006, 0.003), panelMat, M4(0, ly + 0.8, 0.77, -0.12, 0, 0));
    const pipe = (a, b) => at(pipeGeo(a, b), pipeMat, new THREE.Matrix4());
    for (const sx of [-0.5, 0.5]) {
      pipe(V(sx, ly, -0.17), V(sx, -0.03, -0.17));
      pipe(V(sx, ly, 0.17), V(sx, -0.05, 0.17));
      pipe(V(sx, ly + 0.012, -0.2), V(sx, ly + 0.012, 0.8));
      pipe(V(sx, ly, 0.66), V(sx, ly + 0.42, 0.66));
      pipe(V(sx, ly + 0.42, 0.74), V(sx, ly + 0.84, 0.79));
      pipe(V(sx, ly + 0.4, 0.17), V(sx, ly + 0.4, 0.74));
    }
    pipe(V(-0.5, -0.24, 0.17), V(0.5, -0.24, 0.17));
    blob(x, z + 0.3, 1.5, 1.4, ry);
  };
  // three columns facing the board; the duel desk stands in the middle of the room
  for (const z of [-3.8, -2.85, -1.9]) { dualDesk(-1.75, z, 0.02); dualDesk(0, z, -0.015); dualDesk(1.75, z, 0.01); }
  for (const z of [-0.55, 0.55, 1.65]) { dualDesk(-1.75, z, -0.02); dualDesk(1.75, z, 0.025); }
  dualDesk(0, 1.9, 0.01);

  // teacher's table on the platform
  {
    const ty = FLOOR_Y + PLATFORM_H + 0.76, tx = 0.35, tz = ROOM_FRONT + 0.62;
    furn.add(benchTopMats[1], roundedSlab(1.0, 0.55, 0.03, 0.01, 0.003), M4(tx, ty, tz));
    furn.add(panelMat, roundedSlab(0.95, 0.018, 0.18, 0.004, 0.002), M4(tx, ty - 0.11, tz - 0.25));
    for (const [dx, dz] of [[-0.46, -0.24], [0.46, -0.24], [-0.46, 0.24], [0.46, 0.24]]) furn.add(pipeMat, pipeGeo(V(tx + dx, FLOOR_Y + PLATFORM_H, tz + dz), V(tx + dx, ty - 0.015, tz + dz)));
    furn.add(pipeMat, pipeGeo(V(tx - 0.46, FLOOR_Y + PLATFORM_H + 0.1, tz + 0.24), V(tx + 0.46, FLOOR_Y + PLATFORM_H + 0.1, tz + 0.24)));
    blob(tx, tz, 1.3, 0.85, 0, FLOOR_Y + PLATFORM_H + 0.002);
    const reg = new THREE.Mesh(roundedSlab(0.22, 0.3, 0.025, 0.004, 0.002), new THREE.MeshStandardMaterial({ color: 0x8c2f2a, roughness: 0.7 }));
    reg.position.set(tx - 0.2, ty + 0.03, tz); reg.rotation.y = 0.2; reg.castShadow = true; root.add(reg);
    const duster = new THREE.Mesh(roundedSlab(0.14, 0.055, 0.04, 0.008, 0.004), new THREE.MeshStandardMaterial({ color: 0x5b4330, roughness: 0.85 }));
    duster.position.set(tx + 0.25, ty + 0.035, tz + 0.1); duster.castShadow = true; root.add(duster);
  }
  furn.build(root);

  // the yellow cloth from the photo, a school bag, paper scraps
  const cloth = new THREE.Mesh(roundedSlab(0.2, 0.13, 0.012, 0.03, 0.005), new THREE.MeshStandardMaterial({ color: 0xe8c532, roughness: 0.95 }));
  cloth.position.set(1.95, -0.02, -2.9); cloth.rotation.set(0.06, 0.5, 0); cloth.castShadow = true; root.add(cloth);
  const bag = new THREE.Mesh(roundedSlab(0.3, 0.14, 0.38, 0.04, 0.01), new THREE.MeshStandardMaterial({ color: 0x24406b, roughness: 0.85 }));
  bag.position.set(-1.5, FLOOR_Y + 0.62, 1.15); bag.rotation.set(-0.25, 0.3, 0); bag.castShadow = true; root.add(bag);
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xf0ede4, roughness: 0.9, side: THREE.DoubleSide });
  const pb = new Batch(), prnd = mulberry32(12);
  for (let i = 0; i < 9; i++) {
    const g = new THREE.PlaneGeometry(0.03 + prnd() * 0.05, 0.03 + prnd() * 0.05); g.rotateX(-Math.PI / 2);
    pb.add(paperMat, g, M4((prnd() - 0.5) * 4.6, FLOOR_Y + 0.003, -3 + prnd() * 5, 0, prnd() * 6, 0));
  }
  pb.build(root, { cast: false });

  // wall extras: CCTV camera + conduit, switchboard
  {
    const xb = new Batch();
    xb.add(whiteMat, new THREE.BoxGeometry(0.1, 0.07, 0.06), M4(2.3, 2.3, ROOM_FRONT + 0.04));
    xb.add(whiteMat, new THREE.SphereGeometry(0.05, 12, 8), M4(2.3, 2.24, ROOM_FRONT + 0.08));
    xb.add(whiteMat, new THREE.BoxGeometry(0.02, 0.9, 0.015), M4(-0.35, 2.05, ROOM_FRONT + 0.01));
    xb.add(whiteMat, new THREE.BoxGeometry(2.7, 0.02, 0.015), M4(0.95, 2.5, ROOM_FRONT + 0.01));
    xb.add(whiteMat, new THREE.SphereGeometry(0.035, 10, 8), M4(-0.35, 1.6, ROOM_FRONT + 0.03));
    xb.add(whiteMat, new THREE.BoxGeometry(0.22, 0.26, 0.03), M4(-2.15, 0.7, ROOM_FRONT + 0.015));
    xb.build(root);
  }

  // ---- THE duel desk (same size and top height as the game's): three thick planks with small gaps,
  // chunky square wooden legs, aprons and side stretchers, like the reference image
  const duel = new THREE.Group(); duel.name = 'duelDesk';
  const topT = 0.045, gap = 0.005, plankW = DESK_W / 3;
  const topMat = new THREE.MeshStandardMaterial({ ...weatheredTopTextures(), bumpScale: 0.0012, roughness: 0.95, envMapIntensity: 0.8 });
  for (const k of ['map', 'roughnessMap', 'bumpMap']) { topMat[k].repeat.set(1 / DESK_W, 1 / DESK_L); topMat[k].offset.set(0.5, 0.5); }
  const legL = oldWoodLayers(256, 512, 8, false, { pal: [[70, 44, 26], [112, 76, 46], [150, 110, 70], [140, 128, 112]] });
  const legMat = new THREE.MeshStandardMaterial({ map: tex(legL.col, { srgb: true, repeat: [5, 1.4] }), roughnessMap: tex(legL.rough, { repeat: [5, 1.4] }), roughness: 1, envMapIntensity: 0.6 });
  const edgeMat = legMat.clone(); edgeMat.color.setHex(0x9c8670);   // plank edges / end grain: darker, dirtier
  for (let i = 0; i < 3; i++) {
    const cx = (i - 1) * plankW;
    const g = roundedSlab(plankW - gap, DESK_L - (i === 1 ? 0 : 0.004), topT, 0.008, 0.006);
    const uv = g.attributes.uv;                                   // cap UVs are local metres: shift to desk space
    for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) + cx);
    const plank = new THREE.Mesh(g, [topMat, edgeMat]);           // ExtrudeGeometry groups: 0 = caps, 1 = sides
    plank.position.set(cx, -topT / 2 + (i === 1 ? 0 : -0.0012), 0); plank.rotation.y = (i - 1) * 0.002;
    plank.castShadow = plank.receiveShadow = true; duel.add(plank);
  }
  const du = new Batch();
  const legS = 0.065, lx = DESK_W / 2 - 0.06, lz = DESK_L / 2 - 0.06, legH = Math.abs(FLOOR_Y) - topT;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) du.add(legMat, roundedSlab(legS, legS, legH, 0.006, 0.004), M4(sx * lx, FLOOR_Y + legH / 2, sz * lz));
  for (const sx of [-1, 1]) {
    du.add(legMat, roundedSlab(0.024, DESK_L - 0.16, 0.09, 0.004, 0.003), M4(sx * lx, -topT - 0.045, 0));          // side apron
    du.add(legMat, roundedSlab(0.03, DESK_L - 0.16, 0.035, 0.005, 0.003), M4(sx * lx, FLOOR_Y + 0.2, 0));         // side stretcher
  }
  for (const sz of [-1, 1]) du.add(legMat, roundedSlab(DESK_W - 0.16, 0.024, 0.09, 0.004, 0.003), M4(0, -topT - 0.045, sz * lz));
  du.add(legMat, roundedSlab(DESK_W - 0.16, 0.03, 0.035, 0.005, 0.003), M4(0, FLOOR_Y + 0.2, 0));                 // middle stretcher
  du.add(pipeMat, new THREE.BoxGeometry(DESK_W - 0.1, 0.006, DESK_L - 0.1), M4(0, -topT - 0.012, 0));             // dark board seen through the gaps
  du.build(duel);
  root.add(duel);
  blob(0, 0, 1.05, 1.4);
  blobs.build(root, { cast: false, receive: false });

  // floor/wall corner darkening (cheap ambient occlusion)
  {
    const aoMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: edgeGradientTexture(), transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    const ab = new Batch(), w = 0.5;
    // plane rotated flat: uv.v = 1 at local -z edge; we put that edge on the wall
    const strip = (len, x, z, ry) => { const g = new THREE.PlaneGeometry(len, w); g.rotateX(-Math.PI / 2); g.translate(0, 0, w / 2); ab.add(aoMat, g, M4(x, FLOOR_Y + 0.001, z, 0, ry, 0)); };
    strip(ROOM_X * 2, 0, ROOM_FRONT, 0); strip(ROOM_X * 2, 0, ROOM_BACK, Math.PI);
    strip(ROOM_D, -ROOM_X, MID_Z, -Math.PI / 2); strip(ROOM_D, ROOM_X, MID_Z, Math.PI / 2);
    ab.build(root, { cast: false, receive: false });
  }

  // ---- ceiling: tube lights (off in daytime) + fan
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.3 });
  const cb = new Batch();
  for (const x of [-1.3, 1.3]) for (const z of [-2.4, 0.6]) {
    cb.add(whiteMat, new THREE.BoxGeometry(1.25, 0.04, 0.08), M4(x, CEIL_Y - 0.03, z));
    cb.add(tubeMat, new THREE.CylinderGeometry(0.014, 0.014, 1.18, 10), M4(x, CEIL_Y - 0.06, z, 0, 0, Math.PI / 2));
  }
  cb.build(root, { cast: false });
  const fan = new THREE.Group(); fan.position.set(0, CEIL_Y, -0.6);
  const fanMat = new THREE.MeshStandardMaterial({ color: 0x8a857a, metalness: 0.35, roughness: 0.5 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), pipeMat); rod.position.y = -0.22; fan.add(rod);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.09, 20), fanMat); hub.position.y = -0.47; fan.add(hub);
  const blades = new THREE.Group(); blades.position.y = -0.47; fan.add(blades);
  for (let i = 0; i < 3; i++) {
    const bl = new THREE.Mesh(roundedSlab(0.6, 0.11, 0.008, 0.03, 0.002), fanMat);
    bl.position.x = 0.38; bl.rotation.x = 0.08; bl.castShadow = true;
    const arm = new THREE.Group(); arm.rotation.y = i * Math.PI * 2 / 3; arm.add(bl); blades.add(arm);
  }
  root.add(fan);
  if (animateFan) updaters.push((dt) => { blades.rotation.y += dt * 4.2; });

  // ---- lights: soft overcast daylight through the left windows + bounce from the doorway
  const sunDir = new THREE.Vector3(-4, 2.9, -1.6).normalize();
  const sun = new THREE.DirectionalLight(0xffeccd, 3.2);
  sun.position.copy(sunDir).multiplyScalar(7);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(hi ? 2048 : 1024, hi ? 2048 : 1024);
  sun.shadow.camera.left = -4.0; sun.shadow.camera.right = 4.0; sun.shadow.camera.top = 3.2; sun.shadow.camera.bottom = -2.6;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 16;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  root.add(sun, sun.target);
  // daylight only through the windows: an invisible wall with window holes casts the shadow
  const mask = canvas(512, 256), mc = mask.getContext('2d');
  mc.fillStyle = '#fff'; mc.fillRect(0, 0, 512, 256); mc.fillStyle = '#000';
  for (const z of LEFT_WINDOWS_Z) {
    const u0 = (z - WIN_W / 2 - ROOM_FRONT) / ROOM_D * 512, u1 = (z + WIN_W / 2 - ROOM_FRONT) / ROOM_D * 512;
    const v0 = (1 - (WIN_TOP - FLOOR_Y) / ROOM_H) * 256, v1 = (1 - (WIN_BOTTOM - FLOOR_Y) / ROOM_H) * 256;
    mc.fillRect(u0, v0, u1 - u0, v1 - v0);
  }
  const maskTex = tex(mask, { aniso: 1 });
  maskTex.wrapS = THREE.RepeatWrapping; maskTex.repeat.x = -1;
  // the shadow pass takes alphaMap/alphaTest from the mesh's own material, so the holes live here
  const caster = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_D, ROOM_H), new THREE.MeshBasicMaterial({ alphaMap: maskTex, alphaTest: 0.5, colorWrite: false, depthWrite: false }));
  caster.position.set(-ROOM_X - 0.02, FLOOR_Y + ROOM_H / 2, MID_Z); caster.rotation.y = Math.PI / 2;
  caster.castShadow = true; caster.name = 'sunWindowMask';
  root.add(caster);

  const hemi = new THREE.HemisphereLight(0xfff4e2, 0x5a5348, 0.6);
  root.add(hemi);
  const doorFill = new THREE.PointLight(0xeef2ff, 2.2, 6, 2);
  doorFill.position.set(2.55, 0.7, ROOM_FRONT + 0.4); root.add(doorFill);
  const roomFill = new THREE.DirectionalLight(0xfff2de, 0.3);
  roomFill.position.set(1.5, 3, 2); root.add(roomFill);
  const windowGlow = new THREE.PointLight(0xfff1dc, 4.5, 7, 1.6);
  windowGlow.position.set(-2.3, 1.1, -2.2); root.add(windowGlow);

  // ---- dust in the window light (HIGH only)
  let dust = null;
  if (hi) {
    const N = 300, pos = new Float32Array(N * 3), seeds = new Float32Array(N), rnd = mulberry32(5), into = sunDir.clone().negate();
    for (let i = 0; i < N; i++) {
      const zc = LEFT_WINDOWS_Z[i % 3];
      const p = V(-ROOM_X + 0.1, WIN_BOTTOM + rnd() * (WIN_TOP - WIN_BOTTOM), zc + (rnd() - 0.5) * WIN_W).addScaledVector(into, rnd() * 2.6);
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; seeds[i] = rnd() * 100;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const base = pos.slice();
    dust = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.005, map: softDotTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff0d8, opacity: 0.55 }));
    root.add(dust);
    let time = 0;
    updaters.push((dt) => {
      time += dt;
      for (let i = 0; i < N; i++) {
        const s = seeds[i];
        pos[i * 3] = base[i * 3] + Math.sin(time * 0.13 + s) * 0.05;
        pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(time * 0.09 + s * 1.7) * 0.06;
        pos[i * 3 + 2] = base[i * 3 + 2] + Math.cos(time * 0.11 + s * 0.6) * 0.05;
      }
      g.attributes.position.needsUpdate = true;
    });
  }

  const environment = renderer ? buildEnvironment(renderer) : null;   // the game page builds it on its first frame

  return {
    root,
    environment,
    makeEnvironment: buildEnvironment,
    board,
    fanBlades: blades,
    duelDesk: duel,
    background: new THREE.Color(0x2a261f),
    fog: new THREE.Fog(0xb9ae98, 6, 40),
    toneMappingExposure: 1.12,
    sun,
    dust,
    update(dt) { for (const f of updaters) f(dt); },
    setSun(on) { sun.visible = on; if (dust) dust.visible = on; hemi.intensity = on ? 0.7 : 1.3; }
  };
}
