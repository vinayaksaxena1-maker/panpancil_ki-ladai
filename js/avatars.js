/* js/avatars.js — Comic fighter avatars (Gully Manga Gauntlet).
 * Replaces the old school-uniform photos (assets/student_avatar*.jpg, assets/opponents/stage_XX.jpg).
 * Everything is drawn offline on a canvas with the local Material Symbols font, so no new image files are needed.
 *
 *   window.pfPlaceholderAvatar        dark placeholder (SVG data URI) shown until a real avatar is ready
 *   window.pfDrawBadge(spec)          async → JPEG data URL of a comic badge { icon, bg, fg, tag }
 *   window.pfDefaultAvatar()          sync  → the default player fighter (Blaze), or the placeholder until it is drawn
 *   window.pfRivalAvatar(stage)       sync  → the comic badge for a Gauntlet rival (1–11), or the placeholder until drawn
 *   window.pfAvatarsReady             Promise that resolves once all badges are drawn and the save is migrated
 *
 * Loaded as a classic script in <head>, before the inline orchestrator script.
 */
(function () {
  const PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" fill="#2a2a2a"/>' +
    '<circle cx="80" cy="62" r="26" fill="#3d3b3a"/><path d="M30 140c6-30 26-44 50-44s44 14 50 44z" fill="#3d3b3a"/></svg>');
  window.pfPlaceholderAvatar = PLACEHOLDER;

  const ICON_FONT = "'Material Symbols Outlined'";

  // One look per Gauntlet rival (same order as CAMPAIGN_OPPONENTS in index.html)
  const RIVAL_LOOKS = {
    1: { icon: 'sentiment_very_satisfied', bg: '#00dcbe', fg: '#00382f' }, // BUNTY
    2: { icon: 'bolt', bg: '#1c1b1b', fg: '#ffb703' },                     // ROHAN
    3: { icon: 'psychology', bg: '#ffdba0', fg: '#422c00' },               // ADITYA
    4: { icon: 'shield', bg: '#353534', fg: '#1efbda' },                   // SAMEER
    5: { icon: 'speed', bg: '#ffb703', fg: '#422c00' },                    // FARHAN
    6: { icon: 'swords', bg: '#ad0224', fg: '#ffdba0' },                   // VIKRAM
    7: { icon: 'visibility', bg: '#1c1b1b', fg: '#ffb3b1' },               // NIKHIL
    8: { icon: 'fitness_center', bg: '#00dcbe', fg: '#1c1b1b' },           // ROCKY
    9: { icon: 'local_fire_department', bg: '#ad0224', fg: '#ffb703' },    // KABIR
    10: { icon: 'target', bg: '#ffdba0', fg: '#ad0224' },                  // ARJUN
    11: { icon: 'crown', bg: '#0e0e0e', fg: '#ffb703' }                    // DEV (final boss)
  };
  const FIGHTER_PATHS = {
    blaze: './assets/fighters/blaze.jpg',
    bolt: './assets/fighters/bolt.jpg',
    brawler: './assets/fighters/brawler.jpg',
    raider: './assets/fighters/raider.jpg',
    skull: './assets/fighters/skull.jpg',
    inkmaster: './assets/fighters/inkmaster.jpg'
  };
  window.pfFighterAvatar = (id) => FIGHTER_PATHS[id] || FIGHTER_PATHS.blaze;

  const cache = { rivals: {}, player: null };

  async function drawBadge(spec) {
    try { if (document.fonts && document.fonts.load) await document.fonts.load('112px ' + ICON_FONT, spec.icon); } catch (e) {}
    const c = document.createElement('canvas');
    c.width = 160; c.height = 160;
    const ctx = c.getContext('2d');
    ctx.fillStyle = spec.bg; ctx.fillRect(0, 0, 160, 160);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    for (let y = 6; y < 160; y += 12) for (let x = (y / 12) % 2 ? 12 : 6; x < 160; x += 12) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.save(); ctx.translate(80, 84); ctx.rotate(-0.08);
    ctx.font = '112px ' + ICON_FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(spec.icon, 5, 5);
    ctx.fillStyle = spec.fg; ctx.fillText(spec.icon, 0, 0);
    ctx.restore();
    if (spec.tag) {
      ctx.save(); ctx.translate(8, 8); ctx.rotate(-0.06);
      ctx.fillStyle = '#0e0e0e'; ctx.fillRect(0, 0, 44, 26);
      ctx.fillStyle = spec.fg === '#0e0e0e' || spec.fg === '#1c1b1b' ? '#ffb703' : spec.fg;
      ctx.font = "900 italic 20px 'Anybody', 'Titan One', 'Arial Black', sans-serif";
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(spec.tag, 22, 14);
      ctx.restore();
    }
    return c.toDataURL('image/jpeg', 0.9);
  }
  window.pfDrawBadge = drawBadge;

  window.pfDefaultAvatar = () => FIGHTER_PATHS.blaze;
  window.pfRivalAvatar = (stage) => {
    const s = Math.max(1, Math.min(11, Number(stage) || 1));
    return './assets/opponents/stage_' + String(s).padStart(2, '0') + '.jpg';
  };

  function readSave() {
    try { return JSON.parse(localStorage.getItem('penfight_save_v2') || 'null'); } catch (e) { return null; }
  }

  // Any <img> still showing the placeholder gets its real picture once the badges are drawn.
  function refreshImages() {
    const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    document.querySelectorAll('img').forEach(img => {
      const src = img.getAttribute('src');
      if (src !== PLACEHOLDER && src !== BLANK) return;
      const stage = img.getAttribute('data-rival-stage');
      if (!stage && img.getAttribute('data-pf-ph') !== 'player' && src === BLANK) return;
      const prof = (readSave() || {}).profile || {};
      img.src = stage ? window.pfRivalAvatar(stage) : (prof.avatarCustom || window.pfDefaultAvatar());
      img.style.visibility = '';
    });
  }

  // Old saves: school sketch portraits ('boy'/'girl') and old icon-badge fighter saves upgrade to the Stitch portraits.
  // Uploaded photos (avatar 'custom' without a fighter id) are kept as they are.
  async function migrateSave() {
    const save = readSave() || {};
    const p = save.profile || {};
    if (p.avatar === 'custom' && p.avatarFighter && FIGHTER_PATHS[p.avatarFighter]) {
      if (p.avatarCustom === FIGHTER_PATHS[p.avatarFighter]) return false;
      save.profile = Object.assign(p, { avatarCustom: FIGHTER_PATHS[p.avatarFighter] });
      try { localStorage.setItem('penfight_save_v2', JSON.stringify(save)); } catch (e) { return false; }
      return true;
    }
    if (p.avatar === 'custom' && p.avatarCustom) return false;
    const fighterId = p.avatar === 'girl' ? 'inkmaster' : 'blaze';
    save.profile = Object.assign(p, { avatar: 'custom', avatarCustom: FIGHTER_PATHS[fighterId], avatarFighter: fighterId });
    try { localStorage.setItem('penfight_save_v2', JSON.stringify(save)); } catch (e) { return false; }
    return true;
  }
  window.pfEnsureFighterAvatar = async function () {
    await window.pfAvatarsReady;
    const changed = await migrateSave();
    if (changed && typeof window.syncMenuProfile === 'function') window.syncMenuProfile();
    return changed;
  };

  window.pfAvatarsReady = Promise.resolve();

  window.pfAvatarsReady.then(async () => {
    const changed = await migrateSave();
    const go = () => {
      refreshImages();
      if (changed && typeof window.syncMenuProfile === 'function') window.syncMenuProfile();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  });
})();
