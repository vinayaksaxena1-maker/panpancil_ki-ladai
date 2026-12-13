/*
 * Share card - reward plan feature 9.
 * window.pfShareCard({ kicker, headline, sub, penKey }) draws a 1080x1350 picture on an offscreen canvas
 * (no library) and sends it:
 *   - Android app: window.AndroidShare.shareImage(base64Png, text)  (MainActivity -> share sheet)
 *   - browser with Web Share files: navigator.share({ files })
 *   - otherwise: downloads the PNG.
 * Kids/Families policy: the card shows only game things - the headline, the pen, the team and the rank.
 * Never the player's name, photo or any other personal detail.
 */
(function () {
  'use strict';

  const W = 1080, H = 1350;
  const FONT = "'Anybody', 'Titan One', 'Arial Black', sans-serif";
  const T = function (k, fb, vars) {
    if (typeof window.t !== 'function') return fb;
    const v = window.t(k, vars || {});
    return (v && v !== k) ? v : fb;
  };
  let busy = false;

  function loadImage(src) {
    return new Promise(function (res) {
      if (!src) { res(null); return; }
      const img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { res(null); };
      img.src = src;
    });
  }

  // biggest font size (<= max) at which the text fits the width
  function fitFont(ctx, text, max, width, weight) {
    let size = max;
    do { ctx.font = (weight || '900') + ' italic ' + size + 'px ' + FONT; size -= 4; } while (ctx.measureText(text).width > width && size > 28);
    return size + 4;
  }

  function strokeText(ctx, text, x, y, fill, stroke, lw) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function draw(o) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const team = typeof window.pfTeam === 'function' ? window.pfTeam() : null;
    const teamColor = (team && team.color) || '#ffd23f';
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }

    // background + rays
    const bg = ctx.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.45, H * 0.8);
    bg.addColorStop(0, '#3a3016'); bg.addColorStop(0.55, '#151515'); bg.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H * 0.47);
    ctx.fillStyle = 'rgba(255, 210, 63, 0.10)';
    for (let i = 0; i < 18; i++) {
      ctx.rotate(Math.PI * 2 / 18);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -1100); ctx.lineTo(70, -1100); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // team stripe at the top
    ctx.fillStyle = teamColor; ctx.fillRect(0, 0, W, 22);

    // game name
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = '900 italic 64px ' + FONT;
    strokeText(ctx, 'PEN FIGHT', W / 2, 120, '#ffd23f', '#121212', 12);
    ctx.font = '700 30px ' + FONT;
    ctx.fillStyle = '#e9e3d0';
    ctx.fillText('DESK WARS', W / 2, 166);

    // kicker + headline
    if (o.kicker) {
      ctx.font = '800 34px ' + FONT;
      ctx.fillStyle = '#4dd0e1';
      ctx.fillText(String(o.kicker).toUpperCase(), W / 2, 262);
    }
    const head = String(o.headline || 'FATAAK!').toUpperCase();
    fitFont(ctx, head, 120, W - 120);
    strokeText(ctx, head, W / 2, 380, '#ffd23f', '#121212', 18);

    // pen photo card
    const pd = (o.penKey && typeof window.pfPenData === 'function') ? window.pfPenData(o.penKey) : null;
    const img = await loadImage((pd && pd.img) || '');
    const cx = 140, cy = 450, cw = W - 280, ch = 520;
    ctx.save();
    ctx.translate(W / 2, cy + ch / 2); ctx.rotate(-0.025); ctx.translate(-W / 2, -(cy + ch / 2));
    ctx.fillStyle = '#121212'; roundRect(ctx, cx + 16, cy + 16, cw, ch, 22); ctx.fill();
    ctx.fillStyle = '#f4ecd8'; roundRect(ctx, cx, cy, cw, ch, 22); ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = '#121212'; ctx.stroke();
    if (img) {
      const pad = 26, bw = cw - pad * 2, bh = ch - pad * 2;
      const s = Math.min(bw / img.width, bh / img.height);
      const iw = img.width * s, ih = img.height * s;
      ctx.save(); roundRect(ctx, cx + pad, cy + pad, bw, bh, 12); ctx.clip();
      ctx.drawImage(img, cx + (cw - iw) / 2, cy + (ch - ih) / 2, iw, ih);
      ctx.restore();
    }
    ctx.restore();

    // pen name + sub line
    let y = cy + ch + 110;
    if (pd && pd.name) {
      fitFont(ctx, pd.name.toUpperCase(), 76, W - 140);
      strokeText(ctx, pd.name.toUpperCase(), W / 2, y, '#ffffff', '#121212', 12);
      y += 70;
    }
    if (o.sub) {
      ctx.font = '800 38px ' + FONT;
      fitFont(ctx, String(o.sub).toUpperCase(), 40, W - 160, '800');
      ctx.fillStyle = '#e9e3d0';
      ctx.fillText(String(o.sub).toUpperCase(), W / 2, y);
    }

    // team badge
    if (team && team.label) {
      ctx.font = '900 italic 40px ' + FONT;
      const tw = ctx.measureText(team.label).width + 70;
      const tx = (W - tw) / 2, ty = H - 200;
      ctx.fillStyle = '#121212'; roundRect(ctx, tx + 8, ty + 8, tw, 72, 12); ctx.fill();
      ctx.fillStyle = teamColor; roundRect(ctx, tx, ty, tw, 72, 12); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#121212'; ctx.stroke();
      ctx.fillStyle = '#121212'; ctx.fillText(team.label, W / 2, ty + 51);
    }
    ctx.font = '700 30px ' + FONT;
    ctx.fillStyle = 'rgba(233, 227, 208, 0.75)';
    ctx.fillText(T('share.footer', 'Flick. Smash. Rule the desk!'), W / 2, H - 52);
    return c;
  }

  function toBlob(canvas) {
    return new Promise(function (res) { canvas.toBlob(function (b) { res(b); }, 'image/png'); });
  }

  window.pfShareCard = async function (o) {
    if (busy) return 'busy';
    busy = true;
    try {
      const canvas = await draw(o || {});
      const text = T('share.text', 'I am playing Pen Fight: Desk Wars! Can you beat me?');
      // 1. Android app bridge (android/.../MainActivity.java -> AndroidShare)
      if (window.AndroidShare && typeof window.AndroidShare.shareImage === 'function') {
        const b64 = canvas.toDataURL('image/png').split(',')[1];
        window.AndroidShare.shareImage(b64, text);
        return 'android';
      }
      const blob = await toBlob(canvas);
      const file = blob && typeof File === 'function' ? new File([blob], 'pen-fight.png', { type: 'image/png' }) : null;
      // 2. Web Share with a file
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        try { await navigator.share({ files: [file], text: text }); return 'webshare'; }
        catch (e) { if (e && e.name === 'AbortError') return 'canceled'; }
      }
      // 3. download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'pen-fight.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      return 'download';
    } catch (e) {
      console.warn('[share] failed', e);
      return 'error';
    } finally {
      busy = false;
    }
  };
  // for tests: the picture only
  window.pfShareCardCanvas = function (o) { return draw(o || {}); };
})();
