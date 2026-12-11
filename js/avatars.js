/* js/avatars.js — Fighter and rival portraits (Gully Manga Gauntlet).
 * Local Stitch portraits: assets/fighters/<id>.jpg (6 player fighters) and assets/opponents/stage_XX.jpg (11 rivals).
 *
 *   window.pfPlaceholderAvatar        dark placeholder (SVG data URI)
 *   window.pfFighterAvatar(id)        path of a player fighter portrait (Blaze if the id is unknown)
 *   window.pfDefaultAvatar()          path of the default player fighter (Blaze)
 *   window.pfRivalAvatar(stage)       path of a Gauntlet rival portrait (1–11)
 *   window.pfEnsureFighterAvatar()    migrates old saves to a fighter portrait; resolves true if the save changed
 *   window.pfAvatarsReady             Promise, resolved at once (kept for older callers)
 *
 * Loaded as a classic script in <head>, before the inline orchestrator script.
 */
(function () {
  const PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" fill="#2a2a2a"/>' +
    '<circle cx="80" cy="62" r="26" fill="#3d3b3a"/><path d="M30 140c6-30 26-44 50-44s44 14 50 44z" fill="#3d3b3a"/></svg>');
  window.pfPlaceholderAvatar = PLACEHOLDER;

  const FIGHTER_PATHS = {
    blaze: './assets/fighters/blaze.jpg',
    bolt: './assets/fighters/bolt.jpg',
    brawler: './assets/fighters/brawler.jpg',
    raider: './assets/fighters/raider.jpg',
    skull: './assets/fighters/skull.jpg',
    inkmaster: './assets/fighters/inkmaster.jpg'
  };
  window.pfFighterAvatar = (id) => FIGHTER_PATHS[id] || FIGHTER_PATHS.blaze;

  window.pfDefaultAvatar = () => FIGHTER_PATHS.blaze;
  window.pfRivalAvatar = (stage) => {
    const s = Math.max(1, Math.min(11, Number(stage) || 1));
    return './assets/opponents/stage_' + String(s).padStart(2, '0') + '.jpg';
  };

  function readSave() {
    try { return JSON.parse(localStorage.getItem('penfight_save_v2') || 'null'); } catch (e) { return null; }
  }

  // Any <img> still showing the placeholder or the blank gif gets its real portrait.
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
