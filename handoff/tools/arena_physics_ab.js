// Arena physics A/B check. Paste into the browser console of BOTH pages and compare the output:
//   1) http://localhost:8080/index.html            (real game, old arena)
//   2) http://localhost:8080/sandbox/game.html     (real game, new arena)   [later: the integrated game]
// Run it at the main menu right after load, with the same save (same player / rival pen) in both.
// It clones the live Rapier world (snapshot), places both pens, gives the player pen a fixed speed and
// steps 480 x 1/120 s. Rendering, frame rate and game timers play no part, so only the physics world
// (desk collider, pens, obstacles) is compared.
// PASS: in every shot the same pen(s) fall / stay, and resting positions agree within ~1 cm.
// (Two loads of the SAME page can differ by up to ~1-2 cm on long edge falls: random spawn residue.)
(() => {
  const g = window.gameEngine; const Wd = g.world.constructor;
  const shots = [
    { name: 'seedha halka', p: [0.03, 0.40], o: [0.00, -0.10], v: [-0.05, 0, -1.4] },
    { name: 'tez takkar', p: [0.00, 0.40], o: [0.02, -0.20], v: [0.02, 0, -3.2] },
    { name: 'kinaare se bahar', p: [0.20, 0.30], o: [0.25, 0.00], v: [0.6, 0, -2.0] },
    { name: 'khud girna', p: [0.00, 0.30], o: [0.00, -0.30], v: [-2.5, 0, 0.3] },
  ];
  const q = { x: 0, y: Math.SQRT1_2, z: 0, w: Math.SQRT1_2 };
  const he = g.deskCollider.halfExtents();
  const out = { penP: g.playerPenConfigKey, penO: g.opponentPenConfigKey, desk: [he.x * 2, he.y * 2, he.z * 2].map((n) => +n.toFixed(3)), shots: [] };
  for (const s of shots) {
    const w = Wd.restoreSnapshot(g.world.takeSnapshot());
    w.timestep = 1 / 120;
    const P = w.getRigidBody(g.playerPen.body.handle), O = w.getRigidBody(g.opponentPen.body.handle);
    for (const [B, xz, r] of [[P, s.p, g.playerPen.config.radius], [O, s.o, g.opponentPen.config.radius]]) {
      B.setTranslation({ x: xz[0], y: r, z: xz[1] }, true); B.setRotation(q, true);
      B.setLinvel({ x: 0, y: 0, z: 0 }, true); B.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }
    P.setLinvel({ x: s.v[0], y: s.v[1], z: s.v[2] }, true);
    for (let i = 0; i < 480; i++) w.step();
    const f = (b) => { const t = b.translation(); return [t.x, t.y, t.z].map((n) => +n.toFixed(4)); };
    const pp = f(P), op = f(O);
    out.shots.push({ name: s.name, player: pp, rival: op, playerFell: pp[1] < -0.015, rivalFell: op[1] < -0.015 });
    w.free();
  }
  console.table(out.shots.map((s) => ({ shot: s.name, playerFell: s.playerFell, rivalFell: s.rivalFell, player: s.player.join(', '), rival: s.rival.join(', ') })));
  return out;
})();
