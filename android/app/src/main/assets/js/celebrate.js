/**
 * js/celebrate.js - confetti / stationery rain for reward moments (Reward plan, feature 2).
 * No library: one full-screen <canvas> (pointer-events: none) on top of everything, drawn with
 * requestAnimationFrame only while pieces are falling. The loop stops and the canvas is cleared
 * when the last piece is gone (or after ~3.5 s).
 *
 *   window.celebrate.burst(type, opts)
 *     type: 'paper'      coloured paper bits
 *           'stationery' paper + small pencils, erasers and stars
 *           'chalk'      white/pastel chalk dust (lighter)
 *           'final'      a big mix (tournament champion)
 *     opts: { x, y }     origin in CSS px (default: across the top of the screen)
 *           { count }    number of pieces (default per type)
 *           { team }     true: half the paper bits in the player's team colour (CSS --team)
 *   window.celebrate.stop()   clears at once
 *
 * "Less effects" (Settings, pref lowfx) halves the pieces.
 */
(function () {
  'use strict';

  const COLORS = ['#ffd23f', '#ff5d5d', '#3ec1ff', '#7cff6b', '#ff9f1c', '#c77dff', '#ffffff'];
  const CHALK = ['#ffffff', '#fdf6e3', '#ffe0ec', '#dff6ff', '#fff6b8'];
  const COUNTS = { paper: 110, stationery: 80, chalk: 70, final: 170 };
  const MAX_MS = 3500;

  let canvas = null, ctx = null, pieces = [], raf = 0, startedAt = 0, dpr = 1;

  function lowFx() { return !!(window.pfPref && window.pfPref('lowfx') === true); }

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.id = 'pf-celebrate';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2000;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    window.addEventListener('resize', resize);
    resize();
  }
  function resize() {
    if (!canvas) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  function makePiece(type, ox, oy, fromTop) {
    const W = window.innerWidth;
    let kind = 'paper';
    if (type === 'stationery') kind = pick(['paper', 'paper', 'pencil', 'eraser', 'star']);
    else if (type === 'final') kind = pick(['paper', 'paper', 'paper', 'pencil', 'eraser', 'star', 'star']);
    else if (type === 'chalk') kind = 'chalk';
    const p = {
      kind,
      x: fromTop ? rnd(0, W) : ox,
      y: fromTop ? rnd(-80, -10) : oy,
      vx: fromTop ? rnd(-40, 40) : rnd(-320, 320),
      vy: fromTop ? rnd(60, 200) : rnd(-620, -260),
      rot: rnd(0, Math.PI * 2),
      vr: rnd(-7, 7),
      sway: rnd(0, Math.PI * 2),
      size: kind === 'chalk' ? rnd(2, 4.5) : rnd(6, 11),
      color: kind === 'chalk' ? pick(CHALK) : pick(COLORS),
      life: 0
    };
    if (kind === 'pencil') p.size = rnd(18, 26);
    if (kind === 'star') p.size = rnd(7, 11);
    return p;
  }

  function drawStar(c, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
  }

  function drawPiece(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.kind === 'paper') {
      // flutter: squash the width with the sway
      const w = p.size * (0.35 + 0.65 * Math.abs(Math.cos(p.sway)));
      ctx.fillStyle = p.color;
      ctx.fillRect(-w / 2, -p.size * 0.3, w, p.size * 0.6);
    } else if (p.kind === 'pencil') {
      const L = p.size, H = L * 0.22;
      ctx.fillStyle = '#ffc43d'; ctx.fillRect(-L / 2, -H / 2, L * 0.72, H);            // body
      ctx.fillStyle = '#f7d9a8'; ctx.beginPath();                                       // wood tip
      ctx.moveTo(L * 0.22, -H / 2); ctx.lineTo(L / 2, 0); ctx.lineTo(L * 0.22, H / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath();                                          // lead
      ctx.moveTo(L * 0.42, -H * 0.15); ctx.lineTo(L / 2, 0); ctx.lineTo(L * 0.42, H * 0.15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff7a9c'; ctx.fillRect(-L / 2 - H * 0.6, -H / 2, H * 0.6, H);    // eraser end
    } else if (p.kind === 'eraser') {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-p.size * 0.7, -p.size * 0.4, p.size * 1.4, p.size * 0.8);
      ctx.fillStyle = p.color; ctx.fillRect(-p.size * 0.7, -p.size * 0.4, p.size * 0.6, p.size * 0.8);
    } else if (p.kind === 'star') {
      ctx.fillStyle = '#ffd23f'; drawStar(ctx, p.size);
    } else {
      ctx.globalAlpha = Math.max(0, 1 - p.life / 2.2);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  let lastT = 0;
  function frame(t) {
    const dt = Math.min(0.05, ((t - lastT) || 16) / 1000);
    lastT = t;
    const H = window.innerHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, H);
    let alive = 0;
    for (const p of pieces) {
      if (p.dead) continue;
      p.life += dt;
      const drag = p.kind === 'paper' || p.kind === 'chalk' ? 0.985 : 0.995;
      p.vx *= drag;
      p.vy = p.vy * drag + (p.kind === 'chalk' ? 260 : 520) * dt;
      if (p.kind === 'paper' && p.vy > 120) p.vy = 120 + (p.vy - 120) * 0.9;        // paper floats down
      p.sway += dt * 6;
      p.x += (p.vx + (p.kind === 'paper' ? Math.sin(p.sway) * 40 : 0)) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.y > H + 40 || (p.kind === 'chalk' && p.life > 2.2)) { p.dead = true; continue; }
      alive++;
      drawPiece(p);
    }
    if (!alive || t - startedAt > MAX_MS) { stop(); return; }
    raf = requestAnimationFrame(frame);
  }

  function burst(type, opts) {
    opts = opts || {};
    type = COUNTS[type] ? type : 'paper';
    ensureCanvas();
    resize();
    let n = opts.count || COUNTS[type];
    if (lowFx()) n = Math.ceil(n / 2);
    const fromPoint = typeof opts.x === 'number' && typeof opts.y === 'number';
    // opts.team: half of the paper bits in the player's team colour (--team)
    const teamColor = opts.team ? (getComputedStyle(document.documentElement).getPropertyValue('--team') || '').trim() : '';
    pieces = pieces.filter(p => !p.dead);
    for (let i = 0; i < n; i++) {
      const pc = makePiece(type, opts.x, opts.y, !fromPoint);
      if (teamColor && (pc.kind === 'paper' || pc.kind === 'eraser') && i % 2 === 0) pc.color = teamColor;
      pieces.push(pc);
    }
    if (pieces.length > 400) pieces = pieces.slice(-400);
    startedAt = performance.now();
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    pieces = [];
    if (ctx && canvas) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }

  window.celebrate = { burst, stop, isRunning: () => !!raf };
})();
