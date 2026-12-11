// sandbox/arena_presets.js Ã¢â‚¬â€ arena presets (A: Class 7, plus B-E in Step 3)
import * as THREE from 'three';
import {
  FLOOR_Y, CEIL_Y, ROOM_X, ROOM_FRONT, ROOM_BACK, ROOM_H, ROOM_D, MID_Z,
  PLATFORM_H, PLATFORM_D, PLATFORM_X1, BOARD, DOOR, OPENING,
  LEFT_WINDOWS_Z, WIN_W, WIN_BOTTOM, WIN_TOP,
  mulberry32, makeNoise, fbm, clamp01, lerp, canvas, tex, V, M4, Batch,
  DESK_W, DESK_L, roundedSlab, pipeGeo,
  drawChalkBox, weatheredTopTextures, oldWoodLayers, benchDeskTextures, wallLayer, frontWallTexture, floorTextures,
  plainPlaster, blackboardTexture, doorTexture, corridorTexture, grillTexture,
  outsideTexture, blobTexture, edgeGradientTexture, softDotTexture,
  buildEnvironment, buildDuelDesk,
} from './arena_core.js';

export const ARENA_IDS = ['A', 'B', 'C', 'D', 'E'];

function buildClassroomShell({
  renderer,
  quality = 'high',
  animateFan = true,
  wallBase = [218, 200, 150],
  dado = null,
  floorTint = [108, 110, 108],
  boardOpts = {},
  doorLabels = ['7-B', 'NO ENTRY'],
  duelDeskOpts = {},
  sunColor = 0xffeccd,
  sunIntensity = 3.2,
  sunDirVec = [-4, 2.9, -1.6],
  hemiSky = 0xfff4e2,
  hemiGround = 0x5a5348,
  hemiIntensity = 0.6,
  hemiOffIntensity = 1.3,
  bgHex = 0x2a261f,
  fogHex = 0xb9ae98,
  envOpts = {},
  extraProps = null,
} = {}) {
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
    map: tex(panelL.col, { srgb: true, repeat: [1.6, 3] }),
    roughnessMap: tex(panelL.rough, { repeat: [1.6, 3] }),
    roughness: 1,
    envMapIntensity: 0.6,
  });
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x3a3c3f, roughness: 0.55, metalness: 0.45, envMapIntensity: 0.8 });
  const floorMat = new THREE.MeshStandardMaterial({ ...floorTextures({ tint: floorTint }), roughness: 1, envMapIntensity: 0.7 });
  const cementMat = new THREE.MeshStandardMaterial({ map: tex(plainPlaster(17, [150, 148, 142]), { srgb: true, repeat: [6, 2] }), roughness: 0.9, envMapIntensity: 0.5 });
  const ceilMat = new THREE.MeshStandardMaterial({ map: tex(plainPlaster(14, [232, 226, 206]), { srgb: true, repeat: [8, 10] }), roughness: 1, envMapIntensity: 0.6, emissive: 0x2c2820 });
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
  wallMesh(frontWallTexture(wallBase, { dado }), ROOM_X * 2, 0, ROOM_FRONT, 0);
  wallMesh(tex(wallLayer(42, ROOM_D, 100, wallBase, { dado }).cv, { srgb: true }), ROOM_D, -ROOM_X, MID_Z, Math.PI / 2);
  wallMesh(tex(wallLayer(43, ROOM_D, 100, wallBase, { dado }).cv, { srgb: true }), ROOM_D, ROOM_X, MID_Z, -Math.PI / 2);
  wallMesh(tex(wallLayer(44, ROOM_X * 2, 60, wallBase, { dado }).cv, { srgb: true }), ROOM_X * 2, 0, ROOM_BACK, Math.PI);

  // ---- teacher's platform
  const platW = PLATFORM_X1 + ROOM_X;
  const plat = new THREE.Mesh(new THREE.BoxGeometry(platW, PLATFORM_H, PLATFORM_D), cementMat);
  plat.position.set(-ROOM_X + platW / 2, FLOOR_Y + PLATFORM_H / 2, ROOM_FRONT + PLATFORM_D / 2);
  plat.castShadow = plat.receiveShadow = true; root.add(plat);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(platW, 0.025, 0.03), new THREE.MeshStandardMaterial({ color: 0x6f6c66, roughness: 0.7 }));
  lip.position.set(plat.position.x, FLOOR_Y + PLATFORM_H - 0.012, ROOM_FRONT + PLATFORM_D - 0.012); root.add(lip);

  // ---- blackboard
  const board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshStandardMaterial({ map: blackboardTexture(boardOpts), roughness: 0.88, envMapIntensity: 0.4 }));
  board.position.set(BOARD.x, BOARD.y, ROOM_FRONT + 0.02); board.receiveShadow = true; root.add(board);
  const alu = new THREE.MeshStandardMaterial({ color: 0xc9cbc8, roughness: 0.35, metalness: 0.8, envMapIntensity: 1 });
  const fb = new Batch();
  for (const [w, h, x, y] of [[BOARD.w + 0.04, 0.02, 0, BOARD.h / 2], [BOARD.w + 0.04, 0.02, 0, -BOARD.h / 2], [0.02, BOARD.h, -BOARD.w / 2, 0], [0.02, BOARD.h, BOARD.w / 2, 0]]) {
    fb.add(alu, new THREE.BoxGeometry(w, h, 0.02), M4(BOARD.x + x, BOARD.y + y, ROOM_FRONT + 0.025));
  }
  fb.build(root, { cast: false });

  // ---- steel door, doorway to the corridor, wire-mesh vent on the right wall
  const door = new THREE.Mesh(new THREE.BoxGeometry(DOOR.w, DOOR.h, 0.035), new THREE.MeshStandardMaterial({ map: doorTexture(doorLabels[0], doorLabels[1]), roughness: 0.6, metalness: 0.35, envMapIntensity: 0.7 }));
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

  // ---- left-wall windows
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

  // ---- furniture: dual desks
  const furn = new Batch(), blobs = new Batch();
  const blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: blobTexture(), transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const blob = (x, z, w, d, ry = 0, y = FLOOR_Y + 0.002) => {
    const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
    blobs.add(blobMat, g, M4(x, y, z, 0, ry, 0));
  };
  let deskCount = 0;
  const dualDesk = (x, z, ry = 0) => {
    const P = M4(x, -0.04, z, 0, ry, 0);
    const ly = FLOOR_Y + 0.04;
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

  // yellow cloth, school bag, paper scraps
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

  if (extraProps) extraProps({ root, pipeMat, whiteMat });

  // ---- THE duel desk (0.70 x 1.00 m, top at y = 0)
  const duel = buildDuelDesk(root, blobs, blob, pipeMat, duelDeskOpts);

  // floor/wall corner darkening
  {
    const aoMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: edgeGradientTexture(), transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    const ab = new Batch(), w = 0.5;
    const strip = (len, x, z, ry) => { const g = new THREE.PlaneGeometry(len, w); g.rotateX(-Math.PI / 2); g.translate(0, 0, w / 2); ab.add(aoMat, g, M4(x, FLOOR_Y + 0.001, z, 0, ry, 0)); };
    strip(ROOM_X * 2, 0, ROOM_FRONT, 0); strip(ROOM_X * 2, 0, ROOM_BACK, Math.PI);
    strip(ROOM_D, -ROOM_X, MID_Z, -Math.PI / 2); strip(ROOM_D, ROOM_X, MID_Z, Math.PI / 2);
    ab.build(root, { cast: false, receive: false });
  }

  // ---- ceiling: tube lights + fan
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

  // ---- lights
  const sunDir = new THREE.Vector3(...sunDirVec).normalize();
  const sun = new THREE.DirectionalLight(sunColor, sunIntensity);
  sun.position.copy(sunDir).multiplyScalar(7);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(hi ? 2048 : 1024, hi ? 2048 : 1024);
  sun.shadow.camera.left = -4.0; sun.shadow.camera.right = 4.0; sun.shadow.camera.top = 3.2; sun.shadow.camera.bottom = -2.6;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 16;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  root.add(sun, sun.target);

  const mask = canvas(512, 256), mc = mask.getContext('2d');
  mc.fillStyle = '#fff'; mc.fillRect(0, 0, 512, 256); mc.fillStyle = '#000';
  for (const z of LEFT_WINDOWS_Z) {
    const u0 = (z - WIN_W / 2 - ROOM_FRONT) / ROOM_D * 512, u1 = (z + WIN_W / 2 - ROOM_FRONT) / ROOM_D * 512;
    const v0 = (1 - (WIN_TOP - FLOOR_Y) / ROOM_H) * 256, v1 = (1 - (WIN_BOTTOM - FLOOR_Y) / ROOM_H) * 256;
    mc.fillRect(u0, v0, u1 - u0, v1 - v0);
  }
  const maskTex = tex(mask, { aniso: 1 });
  maskTex.wrapS = THREE.RepeatWrapping; maskTex.repeat.x = -1;
  const caster = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_D, ROOM_H), new THREE.MeshBasicMaterial({ alphaMap: maskTex, alphaTest: 0.5, colorWrite: false, depthWrite: false }));
  caster.position.set(-ROOM_X - 0.02, FLOOR_Y + ROOM_H / 2, MID_Z); caster.rotation.y = Math.PI / 2;
  caster.castShadow = true; caster.name = 'sunWindowMask';
  root.add(caster);

  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiIntensity);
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

  const makeEnvironment = (r) => buildEnvironment(r, envOpts);
  const environment = renderer ? makeEnvironment(renderer) : null;

  return {
    root,
    environment,
    makeEnvironment,
    board,
    fanBlades: blades,
    duelDesk: duel,
    background: new THREE.Color(bgHex),
    fog: new THREE.Fog(fogHex, 6, 40),
    toneMappingExposure: 1.12,
    sun,
    dust,
    update(dt) { for (const f of updaters) f(dt); },
    setSun(on) { sun.visible = on; if (dust) dust.visible = on; hemi.intensity = on ? 0.7 : hemiOffIntensity; },
  };
}

export const ARENA_PRESETS = {
  A: {
    id: 'A',
    name: 'Class 7',
    build(renderer, opts = {}) {
      return buildClassroomShell({ renderer, ...opts });
    },
  },
  B: {
    id: 'B',
    name: 'Lunch Break',
    build(renderer, opts = {}) {
      const topTextures = weatheredTopTextures({
        seed: 105,
        palFn: (t) => [[48 + t, 30 + t, 18], [86 + t, 58 + t, 34], [122 + t, 88 + t, 56], [124, 114, 102]],
        chalkStroke: [236, 232, 220],
        extraPaint({ c, r, W, H, rnd }) {
          // oil & food smudges from lunch tiffins
          for (let i = 0; i < 6; i++) {
            const x = 100 + rnd() * (W - 200), y = 140 + rnd() * (H - 280), rad = 35 + rnd() * 55;
            const g = c.createRadialGradient(x, y, 0, x, y, rad);
            g.addColorStop(0, 'rgba(65,42,14,0.28)');
            g.addColorStop(0.6, 'rgba(85,55,18,0.14)');
            g.addColorStop(1, 'rgba(85,55,18,0)');
            c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
            r.fillStyle = 'rgba(70,70,70,0.35)';
            r.beginPath(); r.arc(x, y, rad * 0.7, 0, Math.PI * 2); r.fill();
          }
          // bottle & tiffin ring marks
          for (let i = 0; i < 6; i++) {
            const x = 90 + rnd() * (W - 180), y = 110 + rnd() * (H - 220), rad = 26 + rnd() * 18;
            c.strokeStyle = 'rgba(28,18,10,0.32)'; c.lineWidth = 3.5;
            c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2 * (0.75 + rnd() * 0.25)); c.stroke();
          }
        },
      });
      return buildClassroomShell({
        renderer,
        ...opts,
        boardOpts: { classLabel: 'Ã Â¤â€¢Ã Â¤â€¢Ã Â¥ÂÃ Â¤Â·Ã Â¤Â¾ 7', prompt1: 'LUNCH BREAK', prompt2: 'HW: Ex 4.2' },
        duelDeskOpts: {
          topTextures,
          legPal: [[52, 34, 20], [88, 58, 34], [122, 86, 54], [120, 110, 98]],
          edgeHex: 0x7a6652,
          topRoughness: 0.90,
        },
        sunColor: 0xfffaf0,
        sunIntensity: 3.9,
        sunDirVec: [-2.4, 5.2, -0.8],
        hemiSky: 0xffffff,
        hemiGround: 0x625a4e,
        hemiIntensity: 0.65,
        bgHex: 0x312d25,
        fogHex: 0xc5bca8,
        envOpts: { wallColor: [0.28, 0.25, 0.19], windowColor: [1, 0.99, 0.96], windowScale: 7.5 },
        extraProps({ root }) {
          const { canvas: mkCanvas, tex: mkTex, mulberry32: mkRnd } = { canvas, tex, mulberry32 };
          // brushed stainless steel texture with realistic vertical/circumferential sheen
          const steelCv = mkCanvas(256, 256), sCtx = steelCv.getContext('2d');
          const sg = sCtx.createLinearGradient(0, 0, 256, 0);
          sg.addColorStop(0, '#8d949b'); sg.addColorStop(0.22, '#e4e9ee'); sg.addColorStop(0.45, '#aeb5bc');
          sg.addColorStop(0.7, '#eef2f5'); sg.addColorStop(1, '#858c94');
          sCtx.fillStyle = sg; sCtx.fillRect(0, 0, 256, 256);
          const sRnd = mkRnd(41);
          for (let y = 0; y < 256; y++) {
            const v = (sRnd() - 0.5) * 24;
            sCtx.fillStyle = v > 0 ? `rgba(255,255,255,${v / 140})` : `rgba(0,0,0,${-v / 140})`;
            sCtx.fillRect(0, y, 256, 1);
          }
          const steelTex = mkTex(steelCv, { srgb: true });
          const steelMat = new THREE.MeshPhysicalMaterial({
            map: steelTex, color: 0xe6ebef, metalness: 0.92, roughness: 0.22, clearcoat: 0.35, clearcoatRoughness: 0.2, envMapIntensity: 1.35,
          });
          const clampMat = new THREE.MeshStandardMaterial({ color: 0x2d3238, metalness: 0.85, roughness: 0.3 });
          const lidDarkRed = new THREE.MeshPhysicalMaterial({ color: 0x8a221d, roughness: 0.32, metalness: 0.05, clearcoat: 0.45 });
          const lidNavy = new THREE.MeshPhysicalMaterial({ color: 0x1a385c, roughness: 0.32, metalness: 0.05, clearcoat: 0.45 });

          // realistic bottle texture with printed label, water level, and condensation micro-specks
          const bottleTex = (waterRgb, labelBg, accent) => {
            const c = mkCanvas(256, 256), g = c.getContext('2d');
            // clear upper air zone
            g.fillStyle = `rgb(${Math.min(255, waterRgb[0] + 95)},${Math.min(255, waterRgb[1] + 95)},${Math.min(255, waterRgb[2] + 85)})`;
            g.fillRect(0, 0, 256, 95);
            // water-filled lower zone
            const wg = g.createLinearGradient(0, 95, 0, 256);
            wg.addColorStop(0, `rgb(${waterRgb[0] + 20},${waterRgb[1] + 25},${waterRgb[2] + 25})`);
            wg.addColorStop(1, `rgb(${waterRgb[0]},${waterRgb[1]},${waterRgb[2]})`);
            g.fillStyle = wg; g.fillRect(0, 95, 256, 161);
            // meniscus line
            g.fillStyle = 'rgba(255,255,255,0.65)'; g.fillRect(0, 94, 256, 3);
            // wrapper label
            g.fillStyle = labelBg; g.fillRect(0, 118, 256, 58);
            g.fillStyle = accent; g.fillRect(0, 122, 256, 6); g.fillRect(0, 166, 256, 6);
            g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = 'bold 20px sans-serif';
            g.fillText('AQUA', 28, 152); g.fillText('PURE', 148, 152);
            return mkTex(c, { srgb: true });
  };
          const plasticBlueMat = new THREE.MeshPhysicalMaterial({
            map: bottleTex([36, 108, 162], '#0f4c81', '#5ec2f2'),
            roughness: 0.12, metalness: 0.0, clearcoat: 0.9, clearcoatRoughness: 0.1, envMapIntensity: 1.25,
          });
          const plasticGreenMat = new THREE.MeshPhysicalMaterial({
            map: bottleTex([36, 124, 92], '#145c43', '#6ee0b4'),
            roughness: 0.12, metalness: 0.0, clearcoat: 0.9, clearcoatRoughness: 0.1, envMapIntensity: 1.25,
          });
          const flaskMat = new THREE.MeshPhysicalMaterial({
            map: steelTex, color: 0xd0d6dc, roughness: 0.18, metalness: 0.90, clearcoat: 0.4, envMapIntensity: 1.3,
          });
          const capBlack = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.4 });
          const capBlue = new THREE.MeshStandardMaterial({ color: 0x0d4f8b, roughness: 0.35 });
          const capGreen = new THREE.MeshStandardMaterial({ color: 0x126649, roughness: 0.35 });

          // LatheGeometry contoured Indian water bottle profile (real waist + ribs + shoulder + neck)
          const bottlePts = [
            new THREE.Vector2(0.001, 0.0), new THREE.Vector2(0.032, 0.0), new THREE.Vector2(0.035, 0.012),
            new THREE.Vector2(0.035, 0.055), new THREE.Vector2(0.031, 0.072), new THREE.Vector2(0.031, 0.088),
            new THREE.Vector2(0.035, 0.105), new THREE.Vector2(0.033, 0.118), new THREE.Vector2(0.035, 0.128),
            new THREE.Vector2(0.033, 0.138), new THREE.Vector2(0.035, 0.148),
            new THREE.Vector2(0.025, 0.172), new THREE.Vector2(0.015, 0.188), new THREE.Vector2(0.015, 0.202),
            new THREE.Vector2(0.001, 0.202),
          ];
          const bottleGeo = new THREE.LatheGeometry(bottlePts, 24);
          bottleGeo.computeVertexNormals();

          // 3-tier round Indian steel tiffin dabba (stacked cylinders + dark seam rings + side straps + arch handle)
          const addRoundTiffin = (x, y, z, ry) => {
            const grp = new THREE.Group();
            grp.position.set(x, y, z); grp.rotation.y = ry;
            for (let t = 0; t < 3; t++) {
              const tier = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.052, 0.034, 22), steelMat);
              tier.position.y = t * 0.035; tier.castShadow = tier.receiveShadow = true; grp.add(tier);
              const seam = new THREE.Mesh(new THREE.CylinderGeometry(0.0555, 0.0555, 0.003, 22), clampMat);
              seam.position.y = t * 0.035 + 0.017; grp.add(seam);
            }
            const topLid = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.010, 22), steelMat);
            topLid.position.y = 0.092; topLid.castShadow = true; grp.add(topLid);
            for (const sx of [-0.056, 0.056]) {
              const strap = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.115, 0.014), clampMat);
              strap.position.set(sx, 0.042, 0); grp.add(strap);
            }
            const handle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.003, 8, 16, Math.PI), clampMat);
            handle.position.y = 0.098; grp.add(handle);
            root.add(grp);
  };

          // flat steel tiffin with recessed lid & front latch
          const addFlatTiffin = (x, y, z, ry, lidMat = null) => {
            const grp = new THREE.Group();
            grp.position.set(x, y, z); grp.rotation.y = ry;
            const body = new THREE.Mesh(roundedSlab(0.165, 0.115, 0.042, 0.022, 0.006), steelMat);
            body.castShadow = body.receiveShadow = true; grp.add(body);
            const lid = new THREE.Mesh(roundedSlab(0.172, 0.122, 0.013, 0.022, 0.004), lidMat || steelMat);
            lid.position.y = 0.023; lid.castShadow = true; grp.add(lid);
            for (const sx of [-0.086, 0.086]) {
              const clip = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.030, 0.024), clampMat);
              clip.position.set(sx, 0.008, 0); grp.add(clip);
            }
            root.add(grp);
  };

          const addBottle = (x, y, z, mat, cMat) => {
            const grp = new THREE.Group();
            grp.position.set(x, y, z);
            const body = new THREE.Mesh(bottleGeo, mat);
            body.castShadow = body.receiveShadow = true; grp.add(body);
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.0175, 0.022, 16), cMat);
            cap.position.y = 0.205; cap.castShadow = true; grp.add(cap);
            root.add(grp);
  };

          // tiffins on nearby desks (mix of 3-tier round steel dabbas & flat lunchboxes)
          addRoundTiffin(-0.24, 0.00, -1.90, 0.35);
          addFlatTiffin(0.18, 0.005, -1.92, -0.18, lidDarkRed);
          addFlatTiffin(-0.30, 0.005, -2.85, 0.14, lidNavy);
          addRoundTiffin(0.05, 0.00, -2.83, -0.30);
          addFlatTiffin(-1.55, 0.005, -1.90, 0.25, null);
          addRoundTiffin(1.60, 0.00, -1.88, -0.35);
          addFlatTiffin(-1.65, 0.005, -0.55, 0.12, lidNavy);
          addFlatTiffin(1.62, 0.005, -0.55, -0.20, null);

          // contoured water bottles (placed base-at-desk-top: y = -0.025)
          addBottle(0.38, -0.025, -1.90, plasticBlueMat, capBlue);
          addBottle(-0.44, -0.025, -1.88, flaskMat, capBlack);
          addBottle(0.25, -0.025, -2.85, plasticGreenMat, capGreen);
          addBottle(-1.38, -0.025, -1.92, flaskMat, capBlack);
          addBottle(1.42, -0.025, -1.85, plasticBlueMat, capBlue);
          addBottle(1.46, -0.025, -0.55, flaskMat, capBlack);
          addBottle(-1.48, -0.025, -0.55, plasticGreenMat, capGreen);

          // textured realistic school bags (canvas weave + front pocket + zipper)
          const bagCanvas = (rgb) => {
            const c = mkCanvas(128, 128), g = c.getContext('2d'), br = mkRnd(19);
            g.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`; g.fillRect(0, 0, 128, 128);
            for (let y = 0; y < 128; y += 2) for (let x = 0; x < 128; x += 2) {
              const d = Math.round((br() - 0.5) * 18);
              g.fillStyle = `rgb(${rgb[0] + d},${rgb[1] + d},${rgb[2] + d})`;
              g.fillRect(x, y, 2, 2);
            }
            return mkTex(c, { srgb: true });
  };
          const bagRedMat = new THREE.MeshStandardMaterial({ map: bagCanvas([106, 34, 32]), roughness: 0.9 });
          const bagOliveMat = new THREE.MeshStandardMaterial({ map: bagCanvas([50, 68, 44]), roughness: 0.9 });
          const addBag = (x, y, z, rx, ry, rz, mat) => {
            const grp = new THREE.Group();
            grp.position.set(x, y, z); grp.rotation.set(rx, ry, rz);
            const main = new THREE.Mesh(roundedSlab(0.30, 0.13, 0.36, 0.045, 0.015), mat);
            main.castShadow = main.receiveShadow = true; grp.add(main);
            const pocket = new THREE.Mesh(roundedSlab(0.22, 0.04, 0.18, 0.025, 0.008), mat);
            pocket.position.set(0, -0.06, 0.07); pocket.castShadow = true; grp.add(pocket);
            const zip = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.008, 0.008), clampMat);
            zip.position.set(0, 0.01, 0.09); grp.add(zip);
            root.add(grp);
  };
          addBag(1.45, FLOOR_Y + 0.2, -1.35, -0.2, -0.4, 0.08, bagRedMat);
          addBag(-0.28, FLOOR_Y + 0.58, -1.4, -0.18, 0.25, 0, bagOliveMat);

          // extra scattered paper scraps on floor
          const paperMat = new THREE.MeshStandardMaterial({ color: 0xeae6dc, roughness: 0.92, side: THREE.DoubleSide });
          const pb = new Batch(), prnd = mulberry32(77);
          for (let i = 0; i < 18; i++) {
            const g = new THREE.PlaneGeometry(0.04 + prnd() * 0.06, 0.04 + prnd() * 0.06); g.rotateX(-Math.PI / 2);
            pb.add(paperMat, g, M4((prnd() - 0.5) * 4.8, FLOOR_Y + 0.004, -3.5 + prnd() * 5.5, 0, prnd() * 6, 0));
          }
          pb.build(root, { cast: false });
        },
      });
    },
  },
  C: {
    id: 'C',
    name: 'Class 8',
    build(renderer, opts = {}) {
      const topTextures = weatheredTopTextures({
        seed: 162,
        palFn: (t) => [[38 + t, 21 + t, 12], [72 + t, 42 + t, 24], [112 + t, 70 + t, 42], [112, 98, 86]],
        chalkStroke: [238, 234, 222],
        extraPaint({ c, r, W, H, rnd }) {
          // worn forearm polish down the center & edges + subtle chalk dust smudge
          const g = c.createRadialGradient(W * 0.5, H * 0.55, 40, W * 0.5, H * 0.55, W * 0.55);
          g.addColorStop(0, 'rgba(210,185,155,0.10)'); g.addColorStop(1, 'rgba(210,185,155,0)');
          c.fillStyle = g; c.fillRect(0, 0, W, H);
          const rg = r.createRadialGradient(W * 0.5, H * 0.55, 40, W * 0.5, H * 0.55, W * 0.5);
          rg.addColorStop(0, 'rgba(70,70,70,0.45)'); rg.addColorStop(1, 'rgba(70,70,70,0)');
          r.fillStyle = rg; r.fillRect(0, 0, W, H);
          // faint chalk dust smears
          for (let i = 0; i < 4; i++) {
            const cx = 120 + rnd() * (W - 240), cy = 180 + rnd() * (H - 360), rad = 30 + rnd() * 40;
            const cg = c.createRadialGradient(cx, cy, 0, cx, cy, rad);
            cg.addColorStop(0, 'rgba(235,232,224,0.10)'); cg.addColorStop(1, 'rgba(235,232,224,0)');
            c.fillStyle = cg; c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.fill();
          }
        },
      });
      return buildClassroomShell({
        renderer,
        ...opts,
        wallBase: [222, 218, 206],
        dado: { height: 1.25, color: [114, 152, 146] },
        floorTint: [100, 102, 104],
        boardOpts: { classLabel: 'Ã Â¤â€¢Ã Â¤â€¢Ã Â¥ÂÃ Â¤Â·Ã Â¤Â¾ 8', prompt1: 'xÃ‚Â² + 5x + 6 = 0', prompt2: 'Solve for x', baseRgb: [30, 58, 48] },
        doorLabels: ['8-A', 'CLASS VIII'],
        duelDeskOpts: {
          topTextures,
          legPal: [[44, 26, 15], [72, 44, 26], [100, 64, 38], [96, 86, 76]],
          edgeHex: 0x5c402c,
          topRoughness: 0.78,
          bumpScale: 0.0032,
          envMapIntensity: 1.0,
          clearcoat: 0.24,
          clearcoatRoughness: 0.42,
        },
        sunColor: 0xff9f59,
        sunIntensity: 3.5,
        sunDirVec: [-5.5, 1.35, -1.2],
        hemiSky: 0xffd2a8,
        hemiGround: 0x453b36,
        hemiIntensity: 0.58,
        bgHex: 0x261e18,
        fogHex: 0xb08e72,
        envOpts: { wallColor: [0.24, 0.21, 0.18], floorColor: [0.10, 0.10, 0.10], windowColor: [1.0, 0.68, 0.38], windowScale: 6.5 },
        extraProps({ root }) {
          const posterTex = (title, accent, drawDiagram) => {
            const c = canvas(256, 340), g = c.getContext('2d');
            g.fillStyle = '#f2ede0'; g.fillRect(0, 0, 256, 340);
            g.strokeStyle = '#333'; g.lineWidth = 4; g.strokeRect(8, 8, 240, 324);
            g.fillStyle = accent; g.fillRect(14, 14, 228, 42);
            g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center';
            g.fillText(title, 128, 42);
            drawDiagram(g);
            return tex(c, { srgb: true });
  };
          const sciPoster = new THREE.Mesh(
            new THREE.PlaneGeometry(0.68, 0.90),
            new THREE.MeshStandardMaterial({
              map: posterTex('PERIODIC TABLE', '#1c4f78', (g) => {
                const cols = ['#e67e22', '#3498db', '#2ecc71', '#9b59b6', '#e74c3c'];
                for (let r = 0; r < 6; r++) for (let cl = 0; cl < 7; cl++) {
                  if (r === 0 && cl > 0 && cl < 6) continue;
                  g.fillStyle = cols[(r + cl) % cols.length];
                  g.fillRect(24 + cl * 30, 80 + r * 34, 24, 26);
                }
              }),
              roughness: 0.75,
            })
          );
          sciPoster.position.set(-2.22, 1.15, ROOM_FRONT + 0.025);
          root.add(sciPoster);

          const mathPoster = new THREE.Mesh(
            new THREE.PlaneGeometry(0.75, 0.98),
            new THREE.MeshStandardMaterial({
              map: posterTex('GEOMETRY', '#235c42', (g) => {
                g.strokeStyle = '#222'; g.lineWidth = 3;
                g.beginPath(); g.moveTo(50, 220); g.lineTo(200, 220); g.lineTo(125, 95); g.closePath(); g.stroke();
                g.strokeStyle = '#c0392b'; g.beginPath(); g.arc(128, 265, 36, 0, Math.PI * 2); g.stroke();
              }),
              roughness: 0.75,
            })
          );
          mathPoster.position.set(ROOM_X - 0.02, 1.10, -2.2);
          mathPoster.rotation.y = -Math.PI / 2;
          root.add(mathPoster);
        },
      });
    },
  },
  D: {
    id: 'D',
    name: 'Staff Room Corridor',
    build(renderer, opts = {}) {
      const hi = (opts.quality || 'high') === 'high';
      const root = new THREE.Group();
      const updaters = [];

      const COR_X_L = -1.95;
      const COR_X_R = 1.95;
      const COR_FRONT = -6.0;
      const COR_BACK = 3.2;
      const COR_D = COR_BACK - COR_FRONT;
      const COR_MID_Z = (COR_FRONT + COR_BACK) / 2;
      const COR_W = COR_X_R - COR_X_L;

      // ---- materials
      const floorMat = new THREE.MeshStandardMaterial({ ...floorTextures({ tint: [118, 116, 110], slab: 0.9 }), roughness: 0.85, envMapIntensity: 0.75 });
      const wallPlaster = tex(wallLayer(71, COR_D, 100, [224, 214, 188], { dado: { height: 1.15, color: [116, 128, 120] } }).cv, { srgb: true });
      const frontPlaster = tex(wallLayer(72, COR_W, 110, [224, 214, 188], { dado: { height: 1.15, color: [116, 128, 120] } }).cv, { srgb: true });
      const backPlaster = tex(wallLayer(73, COR_W, 60, [218, 208, 182], { dado: { height: 1.15, color: [116, 128, 120] } }).cv, { srgb: true });
      const wallMatR = new THREE.MeshStandardMaterial({ map: wallPlaster, roughness: 0.92, envMapIntensity: 0.55 });
      const wallMatF = new THREE.MeshStandardMaterial({ map: frontPlaster, roughness: 0.92, envMapIntensity: 0.55 });
      const wallMatB = new THREE.MeshStandardMaterial({ map: backPlaster, roughness: 0.92, envMapIntensity: 0.55 });
      const pillarMat = new THREE.MeshStandardMaterial({ map: tex(plainPlaster(74, [216, 206, 182]), { srgb: true, repeat: [2, 6] }), roughness: 0.9, envMapIntensity: 0.6 });
      const ceilMat = new THREE.MeshStandardMaterial({ map: tex(plainPlaster(75, [226, 222, 210]), { srgb: true, repeat: [6, 10] }), roughness: 0.95, emissive: 0x262420 });
      const pipeMat = new THREE.MeshStandardMaterial({ color: 0x2e3538, roughness: 0.45, metalness: 0.6, envMapIntensity: 0.9 });
      const woodL = oldWoodLayers(512, 256, 33, true, { tone: -4 });
      const woodMat = new THREE.MeshStandardMaterial({ map: tex(woodL.col, { srgb: true, repeat: [2, 1] }), roughnessMap: tex(woodL.rough, { repeat: [2, 1] }), roughness: 0.9 });

      // ---- corridor floor & ceiling
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(COR_W, COR_D), floorMat);
      floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y, COR_MID_Z); floor.receiveShadow = true; root.add(floor);
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(COR_W + 0.4, COR_D), ceilMat);
      ceil.rotation.x = Math.PI / 2; ceil.position.set(-0.1, CEIL_Y, COR_MID_Z); root.add(ceil);

      // ---- right wall, far end wall, back wall
      const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(COR_D, ROOM_H), wallMatR);
      rightWall.position.set(COR_X_R, FLOOR_Y + ROOM_H / 2, COR_MID_Z); rightWall.rotation.y = -Math.PI / 2; rightWall.receiveShadow = true; root.add(rightWall);
      const farWall = new THREE.Mesh(new THREE.PlaneGeometry(COR_W, ROOM_H), wallMatF);
      farWall.position.set(0, FLOOR_Y + ROOM_H / 2, COR_FRONT); farWall.receiveShadow = true; farWall.castShadow = true; root.add(farWall);
      const backWall = new THREE.Mesh(new THREE.PlaneGeometry(COR_W, ROOM_H), wallMatB);
      backWall.position.set(0, FLOOR_Y + ROOM_H / 2, COR_BACK); backWall.rotation.y = Math.PI; backWall.receiveShadow = true; root.add(backWall);

      // ---- left open courtyard: sunlit sky & greenery beyond parapet + pillars + steel railing
      const skyCv = canvas(256, 256), sk = skyCv.getContext('2d');
      const sg = sk.createLinearGradient(0, 0, 0, 256);
      sg.addColorStop(0, '#78b8e8'); sg.addColorStop(0.55, '#d6ecf8'); sg.addColorStop(0.7, '#648f48'); sg.addColorStop(1, '#4c6e38');
      sk.fillStyle = sg; sk.fillRect(0, 0, 256, 256);
      const courtyardBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(COR_D + 6, 8), new THREE.MeshBasicMaterial({ map: tex(skyCv, { srgb: true }) }));
      courtyardBackdrop.position.set(COR_X_L - 4.5, 1.5, COR_MID_Z); courtyardBackdrop.rotation.y = Math.PI / 2; root.add(courtyardBackdrop);

      const courtyardGround = new THREE.Mesh(new THREE.PlaneGeometry(5, COR_D + 4), new THREE.MeshBasicMaterial({ color: 0xbcb8a6 }));
      courtyardGround.rotation.x = -Math.PI / 2; courtyardGround.position.set(COR_X_L - 2.6, FLOOR_Y - 0.15, COR_MID_Z); root.add(courtyardGround);

      // parapet wall + pillars + tubular railing along left edge
      const parapetH = 0.88;
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.18, parapetH, COR_D), pillarMat);
      parapet.position.set(COR_X_L, FLOOR_Y + parapetH / 2, COR_MID_Z);
      parapet.castShadow = parapet.receiveShadow = true; root.add(parapet);
      const parapetCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, COR_D), new THREE.MeshStandardMaterial({ color: 0x8b867c, roughness: 0.75 }));
      parapetCap.position.set(COR_X_L, FLOOR_Y + parapetH + 0.02, COR_MID_Z); parapetCap.receiveShadow = true; root.add(parapetCap);

      const colBatch = new Batch();
      const pillarZs = [-5.5, -3.4, -1.3, 0.8, 2.9];
      for (const pz of pillarZs) {
        colBatch.add(pillarMat, new THREE.BoxGeometry(0.28, ROOM_H, 0.28), M4(COR_X_L, FLOOR_Y + ROOM_H / 2, pz));
      }
      // top ceiling beam along pillars
      colBatch.add(pillarMat, new THREE.BoxGeometry(0.28, 0.26, COR_D), M4(COR_X_L, CEIL_Y - 0.13, COR_MID_Z));
      // horizontal railing bars above parapet
      for (const ry of [FLOOR_Y + parapetH + 0.18, FLOOR_Y + parapetH + 0.36]) {
        colBatch.add(pipeMat, pipeGeo(V(COR_X_L, ry, COR_FRONT), V(COR_X_L, ry, COR_BACK), 0.016));
      }
      for (let z = COR_FRONT + 0.4; z < COR_BACK; z += 0.55) {
        colBatch.add(pipeMat, pipeGeo(V(COR_X_L, FLOOR_Y + parapetH, z), V(COR_X_L, FLOOR_Y + parapetH + 0.36, z), 0.01));
      }
      colBatch.build(root);

      // ---- far corridor wall: "STAFF ROOM" door (right) + Notice Board (left, acts as `board`)
      const doorCv = canvas(380, 820), dc = doorCv.getContext('2d');
      const dWood = oldWoodLayers(380, 820, 93, false, { pal: [[48, 28, 16], [84, 52, 30], [116, 74, 46], [96, 82, 70]] });
      dc.drawImage(dWood.col, 0, 0);
      dc.strokeStyle = 'rgba(26,15,8,0.85)'; dc.lineWidth = 6;
      dc.strokeRect(24, 24, 332, 360); dc.strokeRect(24, 416, 332, 380);
      // brass/black nameplate "STAFF ROOM"
      dc.fillStyle = '#1d2226'; dc.fillRect(68, 240, 244, 62);
      dc.strokeStyle = '#d4af37'; dc.lineWidth = 4; dc.strokeRect(72, 244, 236, 54);
      dc.fillStyle = '#f5dc7a'; dc.font = 'bold 26px sans-serif'; dc.textAlign = 'center'; dc.textBaseline = 'middle';
      dc.fillText('STAFF ROOM', 190, 272);
      const staffDoor = new THREE.Mesh(
        new THREE.BoxGeometry(0.96, 2.08, 0.045),
        new THREE.MeshStandardMaterial({ map: tex(doorCv, { srgb: true }), roughness: 0.55, envMapIntensity: 0.7 })
      );
      staffDoor.position.set(0.78, FLOOR_Y + 1.04, COR_FRONT + 0.03);
      staffDoor.castShadow = staffDoor.receiveShadow = true; root.add(staffDoor);
      const handleMat = new THREE.MeshStandardMaterial({ color: 0xd4b24c, metalness: 0.85, roughness: 0.25 });
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.04), handleMat);
      handle.position.set(0.38, FLOOR_Y + 0.98, COR_FRONT + 0.07); root.add(handle);

      // Notice Board (`board`) on far wall left of Staff Room door
      const nbCv = canvas(1024, 512), nc = nbCv.getContext('2d');
      nc.fillStyle = '#8b5e34'; nc.fillRect(0, 0, 1024, 512);
      // cork / green felt notice panel
      nc.fillStyle = '#2d4c3e'; nc.fillRect(28, 28, 968, 456);
      // pinned paper notices
      nc.fillStyle = '#f3efe2'; nc.fillRect(60, 70, 210, 240);
      nc.fillStyle = '#e8e2c8'; nc.fillRect(740, 85, 210, 220);
      nc.fillStyle = '#222'; nc.font = 'bold 22px sans-serif'; nc.fillText('NOTICE', 110, 110);
      nc.font = '16px sans-serif'; nc.fillText('Exam Schedule', 85, 155); nc.fillText('Discipline Rules', 85, 185);
      nc.fillStyle = '#b82e2e'; nc.beginPath(); nc.arc(165, 80, 7, 0, Math.PI * 2); nc.fill();
      nc.fillStyle = '#2856a8'; nc.beginPath(); nc.arc(845, 95, 7, 0, Math.PI * 2); nc.fill();
      nc.fillStyle = '#f6f3e6'; nc.font = 'bold 34px sans-serif'; nc.textAlign = 'center';
      nc.fillText('STAFF ROOM NOTICE BOARD', 512, 74);
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(1.75, 0.95),
        new THREE.MeshStandardMaterial({ map: tex(nbCv, { srgb: true }), roughness: 0.85, envMapIntensity: 0.45 })
      );
      board.position.set(-0.72, FLOOR_Y + 1.48, COR_FRONT + 0.025); board.receiveShadow = true; root.add(board);
      const nbFrame = new Batch();
      for (const [w, h, x, y] of [[1.81, 0.04, 0, 0.475], [1.81, 0.04, 0, -0.475], [0.04, 0.95, -0.885, 0], [0.04, 0.95, 0.885, 0]]) {
        nbFrame.add(woodMat, new THREE.BoxGeometry(w, h, 0.03), M4(-0.72 + x, FLOOR_Y + 1.48 + y, COR_FRONT + 0.03));
      }
      nbFrame.build(root, { cast: false });

      // ---- realistic teacher tables, chairs & waiting bench in the corridor (Staff Room duty zone)
      const wb = new Batch();
      const seatWoodL = oldWoodLayers(256, 256, 44, true, { pal: [[56, 34, 18], [92, 56, 32], [126, 82, 48], [108, 96, 82]] });
      const seatWoodMat = new THREE.MeshStandardMaterial({ map: tex(seatWoodL.col, { srgb: true }), roughnessMap: tex(seatWoodL.rough), roughness: 0.72, envMapIntensity: 0.75 });
      const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x262a2e, roughness: 0.45, metalness: 0.75 });
      const addChair = (cx, cz, ry) => {
        const P = M4(cx, 0, cz, 0, ry, 0);
        const at = (geo, mat, m) => wb.add(mat, geo, P.clone().multiply(m));
        // seat + slightly tilted backrest
        at(roundedSlab(0.42, 0.40, 0.025, 0.015, 0.004), seatWoodMat, M4(0, FLOOR_Y + 0.44, 0));
        at(roundedSlab(0.42, 0.025, 0.24, 0.012, 0.004), seatWoodMat, M4(0, FLOOR_Y + 0.74, -0.19, -0.08, 0, 0));
        // four steel legs + backrest uprights
        for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
          at(pipeGeo(V(lx, FLOOR_Y, lz), V(lx, FLOOR_Y + 0.43, lz), 0.011), darkSteelMat, new THREE.Matrix4());
        }
        for (const lx of [-0.18, 0.18]) {
          at(pipeGeo(V(lx, FLOOR_Y + 0.43, -0.18), V(lx, FLOOR_Y + 0.85, -0.20), 0.011), darkSteelMat, new THREE.Matrix4());
        }
      };

      const registerRed = new THREE.MeshStandardMaterial({ color: 0x7d2320, roughness: 0.75 });
      const fileGreen = new THREE.MeshStandardMaterial({ color: 0x26543c, roughness: 0.8 });
      const paperStackMat = new THREE.MeshStandardMaterial({ color: 0xebe6d6, roughness: 0.9 });
      const cupMat = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.3 });

      const addStaffTable = (tx, tz, ry, variant = 0) => {
        const P = M4(tx, 0, tz, 0, ry, 0);
        const at = (geo, mat, m) => wb.add(mat, geo, P.clone().multiply(m));
        const ty = FLOOR_Y + 0.74;
        at(roundedSlab(0.95, 0.56, 0.032, 0.012, 0.004), seatWoodMat, M4(0, ty, 0));
        at(roundedSlab(0.88, 0.02, 0.18, 0.004, 0.002), woodMat, M4(0, ty - 0.10, -0.25));
        for (const [lx, lz] of [[-0.43, -0.24], [0.43, -0.24], [-0.43, 0.24], [0.43, 0.24]]) {
          at(pipeGeo(V(lx, FLOOR_Y, lz), V(lx, ty - 0.015, lz), 0.014), darkSteelMat, new THREE.Matrix4());
        }
        at(pipeGeo(V(-0.43, FLOOR_Y + 0.12, -0.24), V(0.43, FLOOR_Y + 0.12, -0.24), 0.011), darkSteelMat, new THREE.Matrix4());
        // stacked registers, files, answer sheets, and tea cup on the staff table
        at(roundedSlab(0.22, 0.30, 0.028, 0.004, 0.002), registerRed, M4(-0.20, ty + 0.030, 0.04, 0, 0.18, 0));
        at(roundedSlab(0.21, 0.28, 0.022, 0.004, 0.002), fileGreen, M4(-0.18, ty + 0.056, 0.02, 0, -0.10, 0));
        at(roundedSlab(0.24, 0.32, 0.038, 0.003, 0.002), paperStackMat, M4(0.18, ty + 0.035, -0.02, 0, -0.15, 0));
        if (variant === 0) {
          at(new THREE.CylinderGeometry(0.032, 0.026, 0.075, 12), cupMat, M4(0.32, ty + 0.054, 0.15));
        } else {
          at(new THREE.CylinderGeometry(0.030, 0.032, 0.095, 12), darkSteelMat, M4(-0.34, ty + 0.064, -0.14));
        }
      };

      // left & right staff corridor tables + teacher chairs clearly visible behind the duel desk
      addStaffTable(-1.08, -2.95, 0.12, 0);
      addChair(-1.05, -2.42, 0.25);
      addChair(-1.42, -3.45, Math.PI - 0.3);

      addStaffTable(1.06, -4.15, -0.15, 1);
      addChair(1.02, -3.62, -0.20);

      // corridor waiting bench along right wall (pulled slightly inward so visible in portrait frame)
      for (const bz of [-2.05]) {
        wb.add(seatWoodMat, roundedSlab(0.46, 1.45, 0.036, 0.01, 0.004), M4(COR_X_R - 0.32, FLOOR_Y + 0.44, bz));
        for (const lz of [-0.58, 0.58]) {
          wb.add(darkSteelMat, pipeGeo(V(COR_X_R - 0.50, FLOOR_Y, bz + lz), V(COR_X_R - 0.50, FLOOR_Y + 0.43, bz + lz), 0.015));
          wb.add(darkSteelMat, pipeGeo(V(COR_X_R - 0.14, FLOOR_Y, bz + lz), V(COR_X_R - 0.14, FLOOR_Y + 0.43, bz + lz), 0.015));
        }
      }
      // potted corridor plant near Staff Room door
      const potMat = new THREE.MeshStandardMaterial({ color: 0x9c4d32, roughness: 0.85 });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f5e2e, roughness: 0.72, side: THREE.DoubleSide });
      wb.add(potMat, new THREE.CylinderGeometry(0.14, 0.10, 0.28, 14), M4(1.48, FLOOR_Y + 0.14, COR_FRONT + 0.32));
      wb.build(root);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(roundedSlab(0.08, 0.24, 0.008, 0.03, 0.002), leafMat);
        leaf.position.set(1.48 + Math.cos(a) * 0.09, FLOOR_Y + 0.34, COR_FRONT + 0.32 + Math.sin(a) * 0.09);
        leaf.rotation.set(-0.45, -a + Math.PI / 2, 0);
        leaf.castShadow = true;
        root.add(leaf);
      }

      // ---- THE duel desk: realistic weathered painted corridor bench (soft directional wear at edges/seams, no map blobs)
      const blobs = new Batch();
      const blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: blobTexture(), transparent: true, opacity: 0.65, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const blob = (x, z, w, d, ry = 0, y = FLOOR_Y + 0.002) => {
        const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
        blobs.add(blobMat, g, M4(x, y, z, 0, ry, 0));
      };

      const W = 840, H = 1200, planks = 3, pw = W / planks;
      const col = canvas(W, H), rough = canvas(W, H), bump = canvas(W, H);
      const cCtx = col.getContext('2d'), rCtx = rough.getContext('2d'), bCtx = bump.getContext('2d');
      const paintNoise = makeNoise(184);
      const grainNoise = makeNoise(245);
      for (let p = 0; p < planks; p++) {
        const t = [2, -3, 4][p];
        const L = oldWoodLayers(Math.round(pw), H, 201 + p * 17, false, { pal: [[54 + t, 38 + t, 24], [88 + t, 64 + t, 40], [120 + t, 88 + t, 58], [108, 98, 86]] });
        const x0 = Math.round(p * pw);
        cCtx.drawImage(L.col, x0, 0); rCtx.drawImage(L.rough, x0, 0); bCtx.drawImage(L.bump, x0, 0);
      }
      // realistic old rubbed-off painted enamel: uneven worn-through spots (friction + along-grain sanding)
      // where paint thins out completely to bare aged wood in some patches and stays thick in others
      const cI = cCtx.getImageData(0, 0, W, H), rI = rCtx.getImageData(0, 0, W, H), bI = bCtx.getImageData(0, 0, W, H);
      const basePaint = [70, 90, 84];
      const rubSpot = (nx, ny, rx, ry) => {
        const d = Math.hypot(nx / rx, ny / ry);
        return clamp01(1 - d);
      };
      for (let y = 0; y < H; y++) {
        const ey = Math.min(y, H - 1 - y) / H;
        const ny = y / H;
        for (let x = 0; x < W; x++) {
          const plX = x % pw;
          const seamDist = Math.min(plX, pw - 1 - plX) / pw;
          const ex = Math.min(x, W - 1 - x) / W;
          const nx = x / W;
          const brush = paintNoise(x * 0.18, y * 0.007);
          // elongated along-grain wear + uneven macro worn patches
          const macroWear = fbm(paintNoise, x * 0.0055, y * 0.0028, 4);
          const grainRub = fbm(grainNoise, x * 0.028, y * 0.0045, 3);
          const edgeRub = clamp01(1 - Math.min(seamDist * 5.2, ex * 7.5, ey * 8.5));
          // natural hand/book rub patches (offset off-center so asymmetric & lived-in)
          const patch1 = rubSpot(nx - 0.62, ny - 0.68, 0.24, 0.19);
          const patch2 = rubSpot(nx - 0.34, ny - 0.27, 0.21, 0.16);
          const patch3 = rubSpot(nx - 0.78, ny - 0.20, 0.18, 0.22);
          const spotBoost = Math.max(patch1, patch2, patch3) * 0.36;
          const wearScore = macroWear * 0.56 + grainRub * 0.28 + edgeRub * 0.42 + spotBoost;
          // smooth feathered transition: > 0.72 bare wood completely rubbed off, 0.54-0.72 thinned paint
          const paintAlpha = 1 - clamp01((wearScore - 0.53) / 0.19);
          const i = (y * W + x) * 4;
          if (paintAlpha > 0.01) {
            const tone = 0.86 + (brush - 0.5) * 0.12 + (macroWear - 0.5) * 0.16;
            const pR = basePaint[0] * tone, pG = basePaint[1] * tone, pB = basePaint[2] * tone;
            cI.data[i] = lerp(cI.data[i], pR, paintAlpha);
            cI.data[i + 1] = lerp(cI.data[i + 1], pG, paintAlpha);
            cI.data[i + 2] = lerp(cI.data[i + 2], pB, paintAlpha);
            // rubbed-thin edges are slightly smoother/glossier from hand friction
            const rubbedGloss = (1 - paintAlpha) * 35;
            const paintR = 152 + (brush - 0.5) * 28 - rubbedGloss;
            rI.data[i] = rI.data[i + 1] = rI.data[i + 2] = lerp(rI.data[i] - rubbedGloss * 0.5, paintR, paintAlpha);
            bI.data[i] = bI.data[i + 1] = bI.data[i + 2] = lerp(bI.data[i], 158 + (brush - 0.5) * 18, paintAlpha);
          }
        }
      }
      cCtx.putImageData(cI, 0, 0); rCtx.putImageData(rI, 0, 0); bCtx.putImageData(bI, 0, 0);
      // realistic paint scratches exposing wood underneath
      const sRnd = mulberry32(312);
      for (let i = 0; i < 95; i++) {
        const sx = sRnd() * W, sy = sRnd() * H, len = 10 + sRnd() * 65;
        const a = sRnd() < 0.55 ? Math.PI / 2 + (sRnd() - 0.5) * 0.35 : sRnd() * Math.PI;
        cCtx.strokeStyle = `rgba(128,92,58,${0.25 + sRnd() * 0.45})`;
        cCtx.lineWidth = 0.8 + sRnd() * 1.4;
        cCtx.beginPath(); cCtx.moveTo(sx, sy); cCtx.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len); cCtx.stroke();
        bCtx.strokeStyle = 'rgba(55,55,55,0.65)';
        bCtx.lineWidth = 1.2;
        bCtx.beginPath(); bCtx.moveTo(sx, sy); bCtx.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len); bCtx.stroke();
      }
      // plank seams
      for (let p = 1; p < planks; p++) {
        const x = p * pw;
        cCtx.fillStyle = 'rgba(18,14,10,0.65)'; cCtx.fillRect(x - 4, 0, 8, H);
        bCtx.fillStyle = 'rgba(0,0,0,0.85)'; bCtx.fillRect(x - 3, 0, 6, H);
      }
      drawChalkBox(cCtx, rCtx, W, H, mulberry32(88), { stroke: [242, 240, 232] });

      const benchTopTextures = {
        map: tex(col, { srgb: true, aniso: 16 }),
        roughnessMap: tex(rough, { aniso: 16 }),
        bumpMap: tex(bump, { aniso: 16 }),
      };

      const duel = buildDuelDesk(root, blobs, blob, pipeMat, {
        topTextures: benchTopTextures,
        legPal: [[62, 78, 72], [78, 96, 88], [94, 112, 104], [96, 80, 64]],
        edgeHex: 0x5c6e66,
        topRoughness: 0.78,
        bumpScale: 0.0022,
        envMapIntensity: 0.88,
        clearcoat: 0.16,
        clearcoatRoughness: 0.50,
      });

      // ---- ceiling lights (corridor tube lights, off/dim in bright daylight)
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.5 });
      const tubeMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, emissive: 0xffffff, emissiveIntensity: 0.18, roughness: 0.3 });
      const cb = new Batch();
      for (const z of [-4.2, -1.6, 1.0]) {
        cb.add(whiteMat, new THREE.BoxGeometry(1.15, 0.04, 0.08), M4(0, CEIL_Y - 0.03, z));
        cb.add(tubeMat, new THREE.CylinderGeometry(0.014, 0.014, 1.08, 10), M4(0, CEIL_Y - 0.06, z, 0, 0, Math.PI / 2));
      }
      cb.build(root, { cast: false });

      // ---- empty fan group (corridor has no ceiling fan; satisfies main.js rotation contract safely)
      const emptyFan = new THREE.Group();
      emptyFan.name = 'noFan';

      // ---- bright courtyard daylight from the open left side
      const sunDir = new THREE.Vector3(-4.5, 2.8, -1.2).normalize();
      const sun = new THREE.DirectionalLight(0xfff5e4, 3.8);
      sun.position.copy(sunDir).multiplyScalar(7);
      sun.target.position.set(0, 0, -1);
      sun.castShadow = true;
      sun.shadow.mapSize.set(hi ? 2048 : 1024, hi ? 2048 : 1024);
      sun.shadow.camera.left = -4.2; sun.shadow.camera.right = 4.2; sun.shadow.camera.top = 3.5; sun.shadow.camera.bottom = -3.0;
      sun.shadow.camera.near = 1; sun.shadow.camera.far = 16;
      sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
      root.add(sun, sun.target);

      const hemi = new THREE.HemisphereLight(0xeef6ff, 0x767066, 0.85);
      root.add(hemi);
      const courtyardFill = new THREE.PointLight(0xfffaf0, 3.5, 8, 1.5);
      courtyardFill.position.set(COR_X_L + 0.5, 1.1, -1.5); root.add(courtyardFill);

      const makeEnv = (r) => buildEnvironment(r, {
        wallColor: [0.30, 0.30, 0.28],
        floorColor: [0.16, 0.16, 0.15],
        windowColor: [0.92, 0.96, 1.0],
        windowScale: 7.5,
      });
      const environment = renderer ? makeEnv(renderer) : null;

      return {
        root,
        environment,
        makeEnvironment: makeEnv,
        board,
        fanBlades: emptyFan,
        duelDesk: duel,
        background: new THREE.Color(0x9ab4c4),
        fog: new THREE.Fog(0xcad4d8, 8, 42),
        toneMappingExposure: 1.05,
        sun,
        dust: null,
        update(dt) { for (const f of updaters) f(dt); },
        setSun(on) { sun.visible = on; hemi.intensity = on ? 0.85 : 1.35; },
      };
    },
  },
  E: {
    id: 'E',
    name: 'School Hall Final',
    build(renderer, opts = {}) {
      const hi = (opts.quality || 'high') === 'high';
      const animateFan = opts.animateFan !== false;
      const root = new THREE.Group();
      const updaters = [];

      const HALL_X = 4.2;
      const HALL_FRONT = -7.2;
      const HALL_BACK = 3.5;
      const HALL_H = 4.2;
      const HALL_CEIL = FLOOR_Y + HALL_H;
      const HALL_D = HALL_BACK - HALL_FRONT;
      const HALL_MID_Z = (HALL_FRONT + HALL_BACK) / 2;

      // ---- hall floor, walls & teak-panel ceiling
      const floorMat = new THREE.MeshPhysicalMaterial({
        ...floorTextures({ tint: [134, 126, 114], slab: 1.4 }),
        roughness: 0.70, clearcoat: 0.18, clearcoatRoughness: 0.35, envMapIntensity: 0.85,
      });
      const stageWoodL = oldWoodLayers(512, 512, 95, true, { pal: [[56, 30, 14], [96, 54, 26], [136, 82, 42], [110, 86, 62]] });
      const stageWoodMat = new THREE.MeshStandardMaterial({ map: tex(stageWoodL.col, { srgb: true, repeat: [4, 2] }), roughnessMap: tex(stageWoodL.rough, { repeat: [4, 2] }), roughness: 0.55, envMapIntensity: 0.85 });
      const wallF = tex(plainPlaster(91, [224, 212, 188], 512), { srgb: true, repeat: [4, 2] });
      const wallS = tex(plainPlaster(92, [218, 206, 182], 512), { srgb: true, repeat: [5, 2] });
      const wallB = tex(plainPlaster(93, [214, 202, 178], 512), { srgb: true, repeat: [4, 2] });
      const ceilMat = new THREE.MeshStandardMaterial({ map: tex(plainPlaster(94, [212, 206, 194]), { srgb: true, repeat: [8, 12] }), roughness: 0.9, emissive: 0x26221c });
      const pipeMat = new THREE.MeshStandardMaterial({ color: 0x2a2d30, roughness: 0.45, metalness: 0.7 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.45 });

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL_X * 2, HALL_D), floorMat);
      floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y, HALL_MID_Z); floor.receiveShadow = true; root.add(floor);
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALL_X * 2, HALL_D), ceilMat);
      ceil.rotation.x = Math.PI / 2; ceil.position.set(0, HALL_CEIL, HALL_MID_Z); root.add(ceil);

      const addWall = (map, w, x, z, ry) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, HALL_H), new THREE.MeshStandardMaterial({ map, roughness: 0.88, envMapIntensity: 0.5 }));
        m.position.set(x, FLOOR_Y + HALL_H / 2, z); m.rotation.y = ry; m.receiveShadow = true; root.add(m);
      };
      addWall(wallF, HALL_X * 2, 0, HALL_FRONT, 0);
      addWall(wallS, HALL_D, -HALL_X, HALL_MID_Z, Math.PI / 2);
      addWall(wallS, HALL_D, HALL_X, HALL_MID_Z, -Math.PI / 2);
      addWall(wallB, HALL_X * 2, 0, HALL_BACK, Math.PI);

      // wall pilasters + warm teak wainscoting dado around hall
      const pilMat = new THREE.MeshStandardMaterial({ color: 0xc2b69e, roughness: 0.85 });
      const pb = new Batch();
      pb.add(stageWoodMat, new THREE.BoxGeometry(HALL_X * 2, 1.35, 0.04), M4(0, FLOOR_Y + 0.675, HALL_FRONT + 0.02));
      pb.add(stageWoodMat, new THREE.BoxGeometry(0.04, 1.35, HALL_D), M4(-HALL_X + 0.02, FLOOR_Y + 0.675, HALL_MID_Z));
      pb.add(stageWoodMat, new THREE.BoxGeometry(0.04, 1.35, HALL_D), M4(HALL_X - 0.02, FLOOR_Y + 0.675, HALL_MID_Z));
      for (const sx of [-HALL_X + 0.12, HALL_X - 0.12]) {
        for (const pz of [-5.8, -3.5, -1.2, 1.1]) {
          pb.add(pilMat, new THREE.BoxGeometry(0.24, HALL_H, 0.34), M4(sx, FLOOR_Y + HALL_H / 2, pz));
        }
      }
      pb.build(root);

      // ---- raised assembly stage at far end + steps
      const STAGE_H = 0.50;
      const STAGE_D = 2.4;
      const STAGE_Z = HALL_FRONT + STAGE_D / 2;
      const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(HALL_X * 2 - 0.4, STAGE_H, STAGE_D), stageWoodMat);
      stageDeck.position.set(0, FLOOR_Y + STAGE_H / 2, STAGE_Z);
      stageDeck.castShadow = stageDeck.receiveShadow = true; root.add(stageDeck);
      // front apron + center steps
      const stageLip = new THREE.Mesh(new THREE.BoxGeometry(HALL_X * 2 - 0.38, 0.05, 0.06), new THREE.MeshStandardMaterial({ color: 0x3b2010, roughness: 0.5 }));
      stageLip.position.set(0, FLOOR_Y + STAGE_H - 0.025, HALL_FRONT + STAGE_D); root.add(stageLip);
      for (let s = 0; s < 2; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 0.32), stageWoodMat);
        step.position.set(0, FLOOR_Y + 0.08 + s * 0.16, HALL_FRONT + STAGE_D + 0.48 - s * 0.30);
        step.castShadow = step.receiveShadow = true; root.add(step);
      }

      // ---- folded velvet stage curtains (maroon/crimson) + top pelmet
      const curtainMat = new THREE.MeshStandardMaterial({ color: 0x78141c, roughness: 0.86, envMapIntensity: 0.4 });
      const curtainDarkMat = new THREE.MeshStandardMaterial({ color: 0x520c12, roughness: 0.9 });
      const cb = new Batch();
      const stageTopY = FLOOR_Y + STAGE_H;
      const curtainH = HALL_H - STAGE_H - 0.1;
      for (const side of [-1, 1]) {
        for (let f = 0; f < 10; f++) {
          const x = side * (3.75 - f * 0.22);
          cb.add(f % 2 === 0 ? curtainMat : curtainDarkMat, new THREE.CylinderGeometry(0.14, 0.15, curtainH, 10), M4(x, stageTopY + curtainH / 2, HALL_FRONT + STAGE_D - 0.22));
        }
      }
      // top pelmet valance across stage opening
      for (let i = -8; i <= 8; i++) {
        cb.add(curtainMat, new THREE.CylinderGeometry(0.18, 0.20, 0.55, 10), M4(i * 0.46, HALL_CEIL - 0.28, HALL_FRONT + STAGE_D - 0.16));
      }
      cb.build(root);

      // ---- "ANNUAL CHAMPIONSHIP" banner (`board`, compatible with updateBlackboardDisplay)
      const banCv = canvas(1200, 420), bc = banCv.getContext('2d');
      const bgGrad = bc.createLinearGradient(0, 0, 1200, 420);
      bgGrad.addColorStop(0, '#5e0f18'); bgGrad.addColorStop(0.5, '#8a1826'); bgGrad.addColorStop(1, '#5e0f18');
      bc.fillStyle = bgGrad; bc.fillRect(0, 0, 1200, 420);
      bc.strokeStyle = '#e5bd4a'; bc.lineWidth = 10; bc.strokeRect(16, 16, 1168, 388);
      bc.strokeStyle = 'rgba(255,224,130,0.45)'; bc.lineWidth = 3; bc.strokeRect(28, 28, 1144, 364);
      bc.fillStyle = '#fde28a'; bc.font = 'bold 74px Georgia, serif'; bc.textAlign = 'center'; bc.textBaseline = 'middle';
      bc.fillText('ANNUAL CHAMPIONSHIP', 600, 145);
      bc.fillStyle = '#fff6dc'; bc.font = 'bold 42px sans-serif';
      bc.fillText('PEN FIGHT  FINALS', 600, 232);
      bc.fillStyle = 'rgba(253,226,138,0.75)'; bc.font = '26px sans-serif';
      bc.fillText('INTER-HOUSE GRAND FINAL', 600, 310);
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(2.85, 1.05),
        new THREE.MeshStandardMaterial({ map: tex(banCv, { srgb: true }), roughness: 0.55, envMapIntensity: 0.6 })
      );
      board.position.set(0, stageTopY + 1.80, HALL_FRONT + 0.15);
      board.receiveShadow = true; root.add(board);

      // stage podium table + gold trophy cup
      const podWood = new THREE.Mesh(roundedSlab(0.95, 0.52, 0.72, 0.015, 0.005), stageWoodMat);
      podWood.position.set(0, stageTopY + 0.36, STAGE_Z + 0.2); podWood.castShadow = podWood.receiveShadow = true; root.add(podWood);
      const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xf4c442, metalness: 0.94, roughness: 0.18, clearcoat: 0.6, envMapIntensity: 1.4 });
      const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0x2b1b12, roughness: 0.4 }));
      cupBase.position.set(0, stageTopY + 0.75, STAGE_Z + 0.2); root.add(cupBase);
      const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.035, 0.09, 14), goldMat);
      cupStem.position.set(0, stageTopY + 0.82, STAGE_Z + 0.2); root.add(cupStem);
      const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.04, 0.14, 16), goldMat);
      cupBowl.position.set(0, stageTopY + 0.93, STAGE_Z + 0.2); cupBowl.castShadow = true; root.add(cupBowl);

      // ---- audience bench rows flanking the center aisle
      const benchL = oldWoodLayers(512, 256, 98, true, { pal: [[66, 38, 20], [104, 62, 34], [136, 86, 48], [116, 98, 78]] });
      const benchMat = new THREE.MeshStandardMaterial({ map: tex(benchL.col, { srgb: true }), roughnessMap: tex(benchL.rough), roughness: 0.72 });
      const seatB = new Batch(), blobs = new Batch();
      const blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: blobTexture(), transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const blob = (x, z, w, d, ry = 0, y = FLOOR_Y + 0.002) => {
        const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
        blobs.add(blobMat, g, M4(x, y, z, 0, ry, 0));
      };
      for (const bz of [-3.65, -2.55, -1.45, -0.35]) {
        for (const bx of [-2.55, -1.25, 1.25, 2.55]) {
          seatB.add(benchMat, roundedSlab(1.05, 0.34, 0.032, 0.01, 0.004), M4(bx, FLOOR_Y + 0.44, bz));
          seatB.add(benchMat, roundedSlab(1.05, 0.025, 0.18, 0.008, 0.003), M4(bx, FLOOR_Y + 0.72, bz + 0.15, -0.1, 0, 0));
          for (const lx of [-0.45, 0.45]) {
            seatB.add(pipeMat, pipeGeo(V(bx + lx, FLOOR_Y, bz - 0.14), V(bx + lx, FLOOR_Y + 0.43, bz - 0.14), 0.012));
            seatB.add(pipeMat, pipeGeo(V(bx + lx, FLOOR_Y, bz + 0.14), V(bx + lx, FLOOR_Y + 0.78, bz + 0.16), 0.012));
          }
          blob(bx, bz, 1.2, 0.55);
        }
      }
      seatB.build(root);

      // ---- THE duel desk: championship polished lacquered mahogany table (low roughness + clearcoat)
      const W = 840, H = 1200, planks = 3, pw = W / planks;
      const col = canvas(W, H), rough = canvas(W, H), bump = canvas(W, H);
      const cCtx = col.getContext('2d'), rCtx = rough.getContext('2d'), bCtx = bump.getContext('2d');
      for (let p = 0; p < planks; p++) {
        const t = [2, -2, 3][p];
        const L = oldWoodLayers(Math.round(pw), H, 130 + p * 11, false, { pal: [[44 + t, 28 + t, 20], [78 + t, 50 + t, 36], [112 + t, 74 + t, 54], [98, 84, 74]] });
        const x0 = Math.round(p * pw);
        cCtx.drawImage(L.col, x0, 0);
        rCtx.drawImage(L.rough, x0, 0);
        bCtx.drawImage(L.bump, x0, 0);
      }
      // warm matte-satin varnish finish (eliminates top-desk glare so even white pens pop crisply)
      rCtx.fillStyle = 'rgba(178,178,178,0.78)'; rCtx.fillRect(0, 0, W, H);
      for (let p = 1; p < planks; p++) {
        const x = p * pw;
        cCtx.fillStyle = 'rgba(20,12,8,0.55)'; cCtx.fillRect(x - 3, 0, 6, H);
        bCtx.fillStyle = 'rgba(0,0,0,0.75)'; bCtx.fillRect(x - 2, 0, 4, H);
      }
      drawChalkBox(cCtx, rCtx, W, H, mulberry32(199), { stroke: [242, 240, 234] });

      const polishTextures = {
        map: tex(col, { srgb: true, aniso: 16 }),
        roughnessMap: tex(rough, { aniso: 16 }),
        bumpMap: tex(bump, { aniso: 16 }),
      };
      const duel = buildDuelDesk(root, blobs, blob, pipeMat, {
        topTextures: polishTextures,
        legPal: [[44, 28, 20], [76, 48, 34], [108, 70, 50], [92, 80, 70]],
        edgeHex: 0x583c2c,
        topRoughness: 0.82,
        bumpScale: 0.0018,
        envMapIntensity: 0.42,
        clearcoat: 0.08,
        clearcoatRoughness: 0.65,
      });

      // ---- overhead glowing tube lights + hall ceiling fans
      const tubeOnMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d6, emissiveIntensity: 1.4, roughness: 0.2 });
      const lb = new Batch();
      for (const lx of [-2.2, 0, 2.2]) for (const lz of [-4.2, -1.4, 1.4]) {
        lb.add(whiteMat, new THREE.BoxGeometry(1.45, 0.05, 0.12), M4(lx, HALL_CEIL - 0.04, lz));
        lb.add(tubeOnMat, new THREE.CylinderGeometry(0.016, 0.016, 1.38, 10), M4(lx, HALL_CEIL - 0.075, lz, 0, 0, Math.PI / 2));
      }
      lb.build(root, { cast: false });

      const fanMat = new THREE.MeshStandardMaterial({ color: 0xd4ccb8, metalness: 0.45, roughness: 0.35 });
      const blades = new THREE.Group();
      for (const fz of [-2.8, 0.0]) {
        const fan = new THREE.Group(); fan.position.set(0, HALL_CEIL, fz);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.65, 8), pipeMat); rod.position.y = -0.32; fan.add(rod);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.09, 20), fanMat); hub.position.y = -0.66; fan.add(hub);
        const subBlades = new THREE.Group(); subBlades.position.y = -0.66; fan.add(subBlades);
        for (let i = 0; i < 3; i++) {
          const bl = new THREE.Mesh(roundedSlab(0.68, 0.12, 0.008, 0.03, 0.002), fanMat);
          bl.position.x = 0.42; bl.rotation.x = 0.08; bl.castShadow = true;
          const arm = new THREE.Group(); arm.rotation.y = i * Math.PI * 2 / 3; arm.add(bl); subBlades.add(arm);
        }
        blades.add(subBlades);
        root.add(fan);
      }
      if (animateFan) updaters.push((dt) => {
        for (const ch of blades.children) ch.rotation.y += dt * 4.0;
      });

      // ---- stage + overhead auditorium lighting
      const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.8);
      keyLight.position.set(-2.0, 4.6, 1.0);
      keyLight.target.position.set(0, 0, -1.5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(hi ? 2048 : 1024, hi ? 2048 : 1024);
      keyLight.shadow.camera.left = -4.5; keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5; keyLight.shadow.camera.bottom = -4.0;
      keyLight.shadow.camera.near = 0.5; keyLight.shadow.camera.far = 16;
      keyLight.shadow.bias = -0.0004; keyLight.shadow.normalBias = 0.02;
      root.add(keyLight, keyLight.target);

      const stageWarm = new THREE.PointLight(0xffcb88, 6.2, 5.2, 2.0);
      stageWarm.position.set(0, stageTopY + 2.3, STAGE_Z + 0.6); root.add(stageWarm);
      const deskSpot = new THREE.PointLight(0xfffcf6, 2.0, 6.5, 1.5);
      deskSpot.position.set(-1.6, 2.5, 0.6); root.add(deskSpot);
      const hemi = new THREE.HemisphereLight(0xf6f6f2, 0x3e322c, 0.78);
      root.add(hemi);

      const makeEnv = (r) => buildEnvironment(r, {
        wallColor: [0.24, 0.16, 0.14],
        floorColor: [0.14, 0.12, 0.10],
        windowColor: [1.0, 0.94, 0.80],
        windowScale: 5.0,
        doorScale: 5.5,
      });
      const environment = renderer ? makeEnv(renderer) : null;

      return {
        root,
        environment,
        makeEnvironment: makeEnv,
        board,
        fanBlades: blades,
        duelDesk: duel,
        background: new THREE.Color(0x1b1512),
        fog: new THREE.Fog(0x3a2c24, 10, 46),
        toneMappingExposure: 1.15,
        sun: keyLight,
        dust: null,
        update(dt) { for (const f of updaters) f(dt); },
        setSun(on) { keyLight.visible = on; deskSpot.intensity = on ? 4.2 : 2.5; hemi.intensity = on ? 0.72 : 1.1; },
      };
    },
  },
};


