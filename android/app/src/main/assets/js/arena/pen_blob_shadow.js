// js/arena/pen_blob_shadow.js: cheap "fake" pen shadow for the LOW arena. Copied from sandbox/.
// LOW has no sun and no shadow map (phone BENCH, Redmi Note 6 Pro: soft sun shadow + env map = 15-21 fps,
// without them 60 fps). So the pen would look like it floats; a soft dark ellipse on the desk under each
// pen keeps it grounded. One quad, one shared 64x64 texture, no lights: almost free on a phone.
import * as THREE from 'three';

let blobTex = null;
function blobTexture() {
  if (blobTex) return blobTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(0,0,0,0.92)');
  grad.addColorStop(0.45, 'rgba(0,0,0,0.7)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  blobTex = new THREE.CanvasTexture(c);
  blobTex.colorSpace = THREE.SRGBColorSpace;
  return blobTex;
}

export function createBlobShadow() {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);                       // lies flat; mesh.rotation.y is then the pen's heading
  const mat = new THREE.MeshBasicMaterial({
    map: blobTexture(), transparent: true, depthWrite: false, fog: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const m = new THREE.Mesh(geo, mat);
  m.name = 'penBlobShadow';
  m.frustumCulled = false;                         // moved during render (see desk_adapter.js)
  m.renderOrder = 1;
  m.visible = false;
  return m;
}

const _axis = new THREE.Vector3();
// pen: the pen's mesh (long axis = local Z, lying on the desk at y = radius). cfg: { length, radius }.
// deskHalfW / deskHalfL: half size of the desk top, so no shadow hangs in the air past the edge.
export function updateBlobShadow(blob, pen, cfg, deskHalfW = 0.35, deskHalfL = 0.5) {
  if (!pen || !cfg) { blob.visible = false; return; }
  const p = pen.position;
  const height = p.y - cfg.radius;                 // 0 = resting on the desk
  const fade = 1 - height / 0.08;
  if (fade <= 0.02 || p.y < -0.01 || Math.abs(p.x) > deskHalfW + 0.01 || Math.abs(p.z) > deskHalfL + 0.01) {
    blob.visible = false;
    return;
  }
  _axis.set(0, 0, 1).applyQuaternion(pen.quaternion);
  const flat = Math.hypot(_axis.x, _axis.z);       // 1 = lying, 0 = standing up
  const width = cfg.radius * 2 * 4.5 * (1 + height * 6);
  const len = cfg.length * (0.25 + 0.75 * flat) * 1.08 + width * 0.6;
  blob.visible = true;
  // nudged a little toward the camera and the right, as if lit from the classroom's left windows
  blob.position.set(p.x + 0.003, 0.0006, p.z + 0.005);
  blob.rotation.set(0, flat > 0.05 ? Math.atan2(_axis.x, _axis.z) : 0, 0);
  blob.scale.set(width, 1, len);
  blob.material.opacity = Math.min(1, fade);
}
