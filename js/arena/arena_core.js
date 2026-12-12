// js/arena/arena_core.js: shared geometry, texture, duel desk, environment and dispose helpers for the arenas. Copied from sandbox/.
import * as THREE from 'three';

export const DESK_W = 0.70;
export const DESK_L = 1.00;
export const DESK_T = 0.03;
export const FLOOR_Y = -0.76;
export const CEIL_Y = 2.55;
export const ROOM_X = 2.9;
export const ROOM_FRONT = -5.3;
export const ROOM_BACK = 3.0;
export const ROOM_H = CEIL_Y - FLOOR_Y;
export const ROOM_D = ROOM_BACK - ROOM_FRONT;
export const MID_Z = (ROOM_BACK + ROOM_FRONT) / 2;
export const PLATFORM_H = 0.2;
export const PLATFORM_D = 1.1;
export const PLATFORM_X1 = 1.12;
export const BOARD = { x: -0.35, w: 2.6, h: 1.15, y: FLOOR_Y + PLATFORM_H + 1.0 + 0.575 };
export const DOOR = { x: 1.78, w: 0.95, h: 2.05 };
export const OPENING = { x0: 2.33, x1: 2.86, h: 2.05 };
export const LEFT_WINDOWS_Z = [-3.95, -2.05, -0.15, 1.75];
export const WIN_W = 1.35;
export const WIN_BOTTOM = 0.25;
export const WIN_TOP = 1.85;
export const HAND = '"Segoe Print", "Comic Sans MS", "Bradley Hand", "Chalkboard", cursive';

// ---------------------------------------------------------------- noise & canvas helpers
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeNoise(seed) {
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

export function fbm(n, x, y, oct = 4) {
  let s = 0, a = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); norm += a; f *= 2.03; a *= 0.5; }
  return s / norm;
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function tex(c, { srgb = false, repeat = null, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = aniso;
  return t;
}

// ---------------------------------------------------------------- wood & desk textures
export function oldWoodLayers(w, h, seed, alongX, { tone = 0, pal = null } = {}) {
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
      const wv = clamp01((fbm(n3, x * 0.005 + 7, y * 0.005, 3) - 0.42) * 2.2);
      R = lerp(R, G[0], wv * 0.42); Gc = lerp(Gc, G[1], wv * 0.42); B = lerp(B, G[2], wv * 0.42);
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

export function deskGraffiti(L, rnd, ppm, amount = 1) {
  const { c, r, b, w, h } = L;
  const P = (m) => m * ppm;
  for (let i = 0; i < 320 * amount; i++) {
    const x = rnd() * w, y = rnd() * h, len = P(0.005 + rnd() * 0.07), a = rnd() * Math.PI;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    const mx = (x + x2) / 2 + (rnd() - 0.5) * len * 0.3, my = (y + y2) / 2 + (rnd() - 0.5) * len * 0.3;
    const draw = (ctx, style, lw) => { ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke(); };
    draw(c, `rgba(205,190,170,${0.05 + rnd() * 0.22})`, 0.6 + rnd() * 0.9);
    draw(r, 'rgba(235,235,235,0.45)', 1.2);
    draw(b, 'rgba(30,30,30,0.5)', 1);
  }
  const chalk = (a) => `rgba(236,234,226,${a})`;
  const words = ['RAHUL', 'SONU', '7-B', 'A+B', 'PK', 'HERO', '2+2=4', 'RAJ', 'JAI HO', 'ROLL 23', 'BOSS', 'N.K.', 'MONU', 'x = 5', 'PINKY', '10/10'];
  const brokenLine = (ctx) => ctx.setLineDash([P(0.004 + rnd() * 0.012), P(0.001 + rnd() * 0.003)]);
  for (let k = 0; k < 9 * amount; k++) {
    const x = rnd() * w, y = rnd() * h, s = P(0.05 + rnd() * 0.06), a = 0.22 + rnd() * 0.4;
    c.save(); c.translate(x, y); c.rotate((rnd() - 0.5) * 1.2);
    c.strokeStyle = chalk(a); c.fillStyle = chalk(a); c.lineWidth = P(0.0025 + rnd() * 0.002); c.lineCap = 'round';
    brokenLine(c);
    const type = rnd();
    if (type < 0.3) {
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
    } else if (type < 0.7) {
      c.setLineDash([]);
      c.font = `${Math.round(P(0.022 + rnd() * 0.02))}px ${HAND}`;
      c.fillText(words[Math.floor(rnd() * words.length)], 0, 0);
    } else if (type < 0.85) {
      c.beginPath(); c.moveTo(0, 0);
      for (let j = 0; j < 10; j++) c.lineTo((rnd() - 0.3) * s, (rnd() - 0.5) * s * 0.5);
      c.stroke();
    } else {
      c.beginPath();
      c.moveTo(0, s * 0.3); c.bezierCurveTo(-s * 0.4, 0, -s * 0.2, -s * 0.3, 0, -s * 0.08); c.bezierCurveTo(s * 0.2, -s * 0.3, s * 0.4, 0, 0, s * 0.3);
      c.stroke();
    }
    c.restore();
  }
  c.setLineDash([]);
  const carveWords = ['SONU', 'RAJ', '2019', 'AK', 'M+P', 'VIKKY'];
  for (let k = 0; k < 3 * amount; k++) {
    const x = rnd() * w * 0.8 + w * 0.05, y = rnd() * h * 0.8 + h * 0.1, rot = (rnd() - 0.5) * 1.4, txt = carveWords[Math.floor(rnd() * carveWords.length)];
    const size = Math.round(P(0.02 + rnd() * 0.015));
    for (const [ctx, style, lw] of [[c, 'rgba(22,12,6,0.8)', P(0.0015)], [r, 'rgba(240,240,240,0.9)', P(0.002)], [b, 'rgba(0,0,0,0.95)', P(0.002)]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `700 ${size}px serif`; ctx.lineWidth = lw; ctx.strokeStyle = style; ctx.strokeText(txt, 0, 0); ctx.restore();
    }
  }
  for (let k = 0; k < 2 * amount; k++) {
    const x = rnd() * w, y = rnd() * h, rad = P(0.01 + rnd() * 0.02);
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(12,14,36,0.8)'); g.addColorStop(1, 'rgba(12,14,36,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
  }
}

export function drawChalkBox(c, r, W, H, rnd, { stroke = [226, 222, 210], margin = 46 } = {}) {
  const m = margin;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [lw, a] of [[24, 0.06], [14, 0.15], [8, 0.36], [4, 0.26]]) {
    c.strokeStyle = `rgba(${stroke[0]},${stroke[1]},${stroke[2]},${a})`; c.lineWidth = lw;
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
}

export function weatheredTopTextures({ palFn = null, chalkStroke = [226, 222, 210], extraPaint = null, seed = 55 } = {}) {
  const W = 840, H = 1200, ppm = 1200, planks = 3, pw = W / planks;
  const rnd = mulberry32(seed);
  const col = canvas(W, H), rough = canvas(W, H), bump = canvas(W, H);
  const c = col.getContext('2d'), r = rough.getContext('2d'), b = bump.getContext('2d');
  for (let p = 0; p < planks; p++) {
    const t = [2, -3, 5][p];
    const pal = palFn ? palFn(t, p) : [[64 + t, 40 + t, 24], [112 + t, 76 + t, 46], [156 + t, 116 + t, 76], [150, 138, 122]];
    const L = oldWoodLayers(Math.round(pw), H, 71 + p * 13, false, { pal });
    const x0 = Math.round(p * pw);
    c.drawImage(L.col, x0, 0); r.drawImage(L.rough, x0, 0); b.drawImage(L.bump, x0, 0);
  }
  for (let p = 1; p < planks; p++) {
    const x = p * pw;
    const g = c.createLinearGradient(x - 10, 0, x + 10, 0);
    g.addColorStop(0, 'rgba(20,12,6,0)'); g.addColorStop(0.5, 'rgba(20,12,6,0.55)'); g.addColorStop(1, 'rgba(20,12,6,0)');
    c.fillStyle = g; c.fillRect(x - 10, 0, 20, H);
    b.fillStyle = 'rgba(0,0,0,0.8)'; b.fillRect(x - 3, 0, 6, H);
  }
  deskGraffiti({ c, r, b, w: W, h: H }, mulberry32(91), ppm * 0.75, 0.9);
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
  for (let i = 0; i < 160; i++) {
    const x = rnd() * W, y = rnd() * H, len = 8 + rnd() * 80, a = rnd() < 0.6 ? Math.PI / 2 + (rnd() - 0.5) * 0.5 : rnd() * Math.PI;
    c.strokeStyle = rnd() < 0.6 ? `rgba(215,195,168,${0.06 + rnd() * 0.18})` : `rgba(36,24,14,${0.1 + rnd() * 0.2})`; c.lineWidth = 0.6 + rnd() * 0.9;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
    b.strokeStyle = 'rgba(40,40,40,0.5)'; b.lineWidth = 1; b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); b.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const x = rnd() * W, y = rnd() * H, rad = 2 + rnd() * rnd() * 14;
    c.fillStyle = `rgba(${18 + rnd() * 20},${26 + rnd() * 20},${70 + rnd() * 50},${0.55 + rnd() * 0.35})`;
    c.beginPath(); c.ellipse(x, y, rad, rad * (0.6 + rnd() * 0.5), rnd() * 3, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = 'rgba(22,22,36,0.8)'; c.font = `48px ${HAND}`;
  c.save(); c.translate(150, 830); c.rotate(-0.08); c.fillText('1+3', 0, 0); c.restore();
  c.save(); c.translate(560, 300); c.rotate(0.1); c.font = `26px ${HAND}`; c.fillText('A+B', 0, 0); c.restore();
  c.strokeStyle = 'rgba(25,25,40,0.5)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(600, 560); for (let k = 0; k < 8; k++) c.lineTo(600 + k * 9, 560 + (k % 2) * 10); c.stroke();
  for (let p = 0; p < planks; p++) for (const yy of [26, H - 26]) for (const dx of [-0.25, 0.25]) {
    const x = (p + 0.5 + dx) * pw, y = yy + (rnd() - 0.5) * 6;
    const g = c.createRadialGradient(x, y, 0, x, y, 7);
    g.addColorStop(0, 'rgba(30,26,22,0.95)'); g.addColorStop(0.6, 'rgba(60,50,40,0.6)'); g.addColorStop(1, 'rgba(60,50,40,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill();
    b.fillStyle = 'rgba(0,0,0,0.9)'; b.beginPath(); b.arc(x, y, 3.5, 0, Math.PI * 2); b.fill();
  }
  if (extraPaint) extraPaint({ c, r, b, W, H, rnd });
  drawChalkBox(c, r, W, H, rnd, { stroke: chalkStroke });
  return { map: tex(col, { srgb: true, aniso: 16 }), roughnessMap: tex(rough, { aniso: 16 }), bumpMap: tex(bump, { aniso: 16 }) };
}

export function benchDeskTextures(seed, pal = null) {
  const W = 880, H = 336, ppm = 800;
  const t = (seed % 3) * 5;
  const L = oldWoodLayers(W, H, seed, true, { pal: pal || [[64 + t, 40 + t, 24], [112 + t, 76 + t, 46], [156 + t, 116 + t, 76], [150, 138, 122]] });
  deskGraffiti(L, mulberry32(seed * 7), ppm, 1.1);
  return { map: tex(L.col, { srgb: true }), roughnessMap: tex(L.rough), bumpMap: tex(L.bump) };
}

// ---------------------------------------------------------------- walls, floor, board, door
export function wallLayer(seed, widthM, ppm, base = [218, 200, 150], { dado = null } = {}) {
  const W = Math.round(widthM * ppm), H = Math.round(ROOM_H * ppm);
  const n1 = makeNoise(seed), n2 = makeNoise(seed + 1), n3 = makeNoise(seed + 2), n4 = makeNoise(seed + 3);
  const cv = canvas(W, H), ctx = cv.getContext('2d'), I = ctx.createImageData(W, H), d = I.data;
  const s = 100 / ppm;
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
      if (dado && hm < dado.height && hm >= 0.12) {
        r = dado.color[0] * k; g = dado.color[1] * k; b = dado.color[2] * k;
      }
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

export function frontWallTexture(base = [218, 200, 150], opts = {}) {
  const L = wallLayer(41, ROOM_X * 2, 150, base, opts);
  const { ctx, ppm } = L;
  const px = (x) => (x + ROOM_X) * ppm;
  const x0 = Math.round(px(BOARD.x - BOARD.w / 2)), x1 = Math.round(px(BOARD.x + BOARD.w / 2));
  const y1 = Math.round(L.py(BOARD.y - BOARD.h / 2 - 0.2)), w = x1 - x0;
  const g = ctx.createLinearGradient(0, y1 - 0.25 * ppm, 0, y1);
  g.addColorStop(0, 'rgba(230,230,225,0)'); g.addColorStop(1, 'rgba(230,230,225,0.18)');
  ctx.fillStyle = g; ctx.fillRect(x0, y1 - 0.25 * ppm, w, 0.25 * ppm);
  for (const a of [DOOR.x - DOOR.w / 2, OPENING.x0]) {
    const gx = ctx.createLinearGradient(px(a) - 0.12 * ppm, 0, px(a), 0);
    gx.addColorStop(0, 'rgba(60,48,30,0)'); gx.addColorStop(1, 'rgba(60,48,30,0.35)');
    ctx.fillStyle = gx; ctx.fillRect(px(a) - 0.12 * ppm, L.py(FLOOR_Y + 1.9), 0.12 * ppm, 1.9 * ppm);
  }
  return tex(L.cv, { srgb: true, aniso: 8 });
}

export function floorTextures({ tint = [108, 110, 108], slab = 1.2 } = {}) {
  const ppm = 150, W = Math.round(ROOM_X * 2 * ppm), H = Math.round(ROOM_D * ppm);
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
      let R = tint[0] * k, G = tint[1] * k, B = tint[2] * k;
      const joint = Math.min(fx, 1 - fx, fz, 1 - fz) * slab;
      if (joint < 0.0025) { R *= 0.8; G *= 0.8; B *= 0.8; }
      const i = (y * W + x) * 4;
      cI.data[i] = R; cI.data[i + 1] = G; cI.data[i + 2] = B; cI.data[i + 3] = 255;
      const rv = 135 + mott * 50 + dirt * 60 + edge * 40;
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

export function plainPlaster(seed, base, size = 256) {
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

export function blackboardTexture({ classLabel = 'कक्षा 7', prompt1 = 'Q. 1  Explain', prompt2 = 'photosynthesis', baseRgb = [40, 84, 64] } = {}) {
  const W = 1200, H = 600, n = makeNoise(31), rnd = mulberry32(8);
  const col = canvas(W, H), c = col.getContext('2d');
  const I = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = fbm(n, x * 0.006, y * 0.008, 4), i = (y * W + x) * 4;
    I.data[i] = baseRgb[0] + f * 16; I.data[i + 1] = baseRgb[1] + f * 22; I.data[i + 2] = baseRgb[2] + f * 16; I.data[i + 3] = 255;
  }
  c.putImageData(I, 0, 0);
  for (let i = 0; i < 60; i++) {
    const x = rnd() * W, y = rnd() * H, rad = 60 + rnd() * 220;
    c.strokeStyle = `rgba(205,220,210,${0.025 + rnd() * 0.05})`; c.lineWidth = 18 + rnd() * 40;
    c.beginPath(); c.arc(x, y, rad, rnd() * 6, rnd() * 6 + 1 + rnd() * 2); c.stroke();
  }
  c.fillStyle = 'rgba(220,230,222,0.06)'; c.font = `60px ${HAND}`;
  c.fillText(prompt1, 260, 200); c.fillText(prompt2, 300, 290);
  c.strokeStyle = 'rgba(240,240,232,0.75)'; c.lineWidth = 3;
  c.strokeRect(20, 18, 120, 230); c.beginPath(); for (let k = 1; k < 5; k++) { c.moveTo(20, 18 + k * 46); c.lineTo(140, 18 + k * 46); } c.stroke();
  c.fillStyle = 'rgba(240,240,232,0.7)'; c.font = `22px ${HAND}`;
  ['Date', classLabel, 'कुल 42', 'उप. 38', 'अनु. 4'].forEach((t, k) => c.fillText(t, 28, 50 + k * 46));
  const g = c.createLinearGradient(0, H - 70, 0, H);
  g.addColorStop(0, 'rgba(230,235,230,0)'); g.addColorStop(1, 'rgba(230,235,230,0.22)');
  c.fillStyle = g; c.fillRect(0, H - 70, W, 70);
  return tex(col, { srgb: true });
}

export function doorTexture(labelTop = '7-B', labelBottom = 'NO ENTRY') {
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
  c.fillText(labelTop, 120, 300); c.fillText(labelBottom, 90, 560);
  return tex(col, { srgb: true });
}

export function corridorTexture() {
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

export function grillTexture() {
  const W = 512, H = 256, col = canvas(W, H), c = col.getContext('2d');
  c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(40,40,40,0.85)'; c.lineWidth = 2;
  for (let k = -H; k < W; k += 16) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + H, H); c.stroke(); c.beginPath(); c.moveTo(k + H, 0); c.lineTo(k, H); c.stroke(); }
  c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
  return tex(col, { srgb: true });
}

export function outsideTexture() {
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

export function blobTexture() {
  const c = canvas(128, 128), ctx = c.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 128, 128);
  ctx.filter = 'blur(14px)'; ctx.fillStyle = '#fff'; ctx.fillRect(30, 30, 68, 68); ctx.filter = 'none';
  return tex(c);
}

export function edgeGradientTexture() {
  const c = canvas(4, 64), ctx = c.getContext('2d'), g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#000'); g.addColorStop(1, '#fff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 4, 64);
  return tex(c);
}

export function softDotTexture() {
  const c = canvas(64, 64), ctx = c.getContext('2d'), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  return tex(c);
}

// ---------------------------------------------------------------- geometry helpers
export function roundedSlab(w, d, h, r = 0.01, bevel = 0.003) {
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

export function pipeGeo(a, b, r = 0.012) {
  const d = b.clone().sub(a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, 8, 1);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function M4(x, y, z, rx = 0, ry = 0, rz = 0) {
  return new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));
}

export function mergeGeos(list) {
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

export class Batch {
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
export function buildEnvironment(renderer, {
  wallColor = [0.26, 0.22, 0.15],
  floorColor = [0.11, 0.11, 0.1],
  windowColor = [1, 0.97, 0.9],
  windowScale = 6,
  doorScale = 5,
  ventScale = 4,
} = {}) {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(ROOM_X * 2, ROOM_H, ROOM_D),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(...wallColor), side: THREE.BackSide })
  );
  room.position.set(0, (CEIL_Y + FLOOR_Y) / 2, MID_Z); env.add(room);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM_X * 2, ROOM_D),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(...floorColor) })
  );
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y + 0.01, MID_Z); env.add(floor);
  const bright = (w, h, k, x, y, z, ry) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(...windowColor).multiplyScalar(k), side: THREE.DoubleSide })
    );
    m.position.set(x, y, z); m.rotation.y = ry; env.add(m);
  };
  LEFT_WINDOWS_Z.forEach((z) => bright(WIN_W, WIN_TOP - WIN_BOTTOM, windowScale, -ROOM_X + 0.05, (WIN_TOP + WIN_BOTTOM) / 2, z, Math.PI / 2));
  bright(OPENING.x1 - OPENING.x0, OPENING.h, doorScale, (OPENING.x0 + OPENING.x1) / 2, FLOOR_Y + OPENING.h / 2, ROOM_FRONT + 0.05, 0);
  bright(1.1, 0.7, ventScale, ROOM_X - 0.05, 1.85, -4.0, -Math.PI / 2);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.04);
  pmrem.dispose();
  env.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
  const envTex = rt.texture;
  const origDispose = envTex.dispose.bind(envTex);
  envTex.dispose = () => {
    rt.dispose();
    origDispose();
  };
  return envTex;
}

// ---------------------------------------------------------------- shared duel desk (0.70 x 1.00 m, top at y = 0)
export function buildDuelDesk(root, blobs, blob, pipeMat, {
  topTextures = null,
  legPal = [[70, 44, 26], [112, 76, 46], [150, 110, 70], [140, 128, 112]],
  edgeHex = 0x9c8670,
  topRoughness = 0.95,
  bumpScale = 0.0012,
  envMapIntensity = 0.8,
  clearcoat = 0,
  clearcoatRoughness = 0.25,
} = {}) {
  const duel = new THREE.Group();
  duel.name = 'duelDesk';
  const topT = 0.045, gap = 0.005, plankW = DESK_W / 3;
  const tTex = topTextures || weatheredTopTextures();
  const topMat = clearcoat > 0
    ? new THREE.MeshPhysicalMaterial({ ...tTex, bumpScale, roughness: topRoughness, envMapIntensity, clearcoat, clearcoatRoughness })
    : new THREE.MeshStandardMaterial({ ...tTex, bumpScale, roughness: topRoughness, envMapIntensity });
  for (const k of ['map', 'roughnessMap', 'bumpMap']) {
    if (topMat[k]) { topMat[k].repeat.set(1 / DESK_W, 1 / DESK_L); topMat[k].offset.set(0.5, 0.5); }
  }
  const legL = oldWoodLayers(256, 512, 8, false, { pal: legPal });
  const legMat = new THREE.MeshStandardMaterial({
    map: tex(legL.col, { srgb: true, repeat: [5, 1.4] }),
    roughnessMap: tex(legL.rough, { repeat: [5, 1.4] }),
    roughness: 1,
    envMapIntensity: 0.6,
  });
  const edgeMat = legMat.clone();
  edgeMat.color.setHex(edgeHex);
  for (let i = 0; i < 3; i++) {
    const cx = (i - 1) * plankW;
    const g = roundedSlab(plankW - gap, DESK_L - (i === 1 ? 0 : 0.004), topT, 0.008, 0.006);
    const uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) + cx);
    const plank = new THREE.Mesh(g, [topMat, edgeMat]);
    plank.position.set(cx, -topT / 2 + (i === 1 ? 0 : -0.0012), 0);
    plank.rotation.y = (i - 1) * 0.002;
    plank.castShadow = plank.receiveShadow = true;
    duel.add(plank);
  }
  const du = new Batch();
  const legS = 0.065, lx = DESK_W / 2 - 0.06, lz = DESK_L / 2 - 0.06, legH = Math.abs(FLOOR_Y) - topT;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) du.add(legMat, roundedSlab(legS, legS, legH, 0.006, 0.004), M4(sx * lx, FLOOR_Y + legH / 2, sz * lz));
  for (const sx of [-1, 1]) {
    du.add(legMat, roundedSlab(0.024, DESK_L - 0.16, 0.09, 0.004, 0.003), M4(sx * lx, -topT - 0.045, 0));
    du.add(legMat, roundedSlab(0.03, DESK_L - 0.16, 0.035, 0.005, 0.003), M4(sx * lx, FLOOR_Y + 0.2, 0));
  }
  for (const sz of [-1, 1]) du.add(legMat, roundedSlab(DESK_W - 0.16, 0.024, 0.09, 0.004, 0.003), M4(0, -topT - 0.045, sz * lz));
  du.add(legMat, roundedSlab(DESK_W - 0.16, 0.03, 0.035, 0.005, 0.003), M4(0, FLOOR_Y + 0.2, 0));
  du.add(pipeMat, new THREE.BoxGeometry(DESK_W - 0.1, 0.006, DESK_L - 0.1), M4(0, -topT - 0.012, 0));
  du.build(duel);
  root.add(duel);
  blob(0, 0, 1.05, 1.4);
  blobs.build(root, { cast: false, receive: false });
  return duel;
}

// ---------------------------------------------------------------- clean disposal (zero GPU memory leak)
export function disposeArena(target, scene = null) {
  if (!target) return;
  const root = target.root || target;
  const seenTex = new Set();
  const seenMat = new Set();
  const seenGeo = new Set();
  if (root && typeof root.traverse === 'function') {
    root.traverse((o) => {
      if (o.geometry && !seenGeo.has(o.geometry)) {
        seenGeo.add(o.geometry);
        o.geometry.dispose();
      }
      if (o.isLight && o.shadow && o.shadow.map) {
        o.shadow.map.dispose();
      }
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of mats) {
        if (!m || seenMat.has(m)) continue;
        seenMat.add(m);
        for (const k in m) {
          const v = m[k];
          if (v && v.isTexture && !seenTex.has(v)) {
            seenTex.add(v);
            v.dispose();
          }
        }
        m.dispose();
      }
    });
  }
  if (target.environment && typeof target.environment.dispose === 'function') {
    target.environment.dispose();
  }
  if (scene && scene.environment && scene.environment !== target.environment && typeof scene.environment.dispose === 'function') {
    scene.environment.dispose();
    scene.environment = null;
  }
}
