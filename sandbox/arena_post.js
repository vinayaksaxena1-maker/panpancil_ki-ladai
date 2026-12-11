// "Phone camera" look shared by the arena sandbox and the sandbox game page: scene -> HDR target ->
// AgX tone mapping, slight background depth of field (desk stays sharp), S-curve, vignette, grain.
import * as THREE from 'three';

export function createPhotoPass(renderer) {
  const rawRender = renderer.render.bind(renderer);   // the un-patched render, so this works even if render is wrapped
  const size = new THREE.Vector2();
  let rt = null;
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: {
      tColor: { value: null }, tDepth: { value: null }, res: { value: new THREE.Vector2() },
      cameraNear: { value: 0.05 }, cameraFar: { value: 30 }, focusDist: { value: 2.4 }, focusRange: { value: 3.5 },
      maxBlur: { value: 3.0 }, vignette: { value: 0.45 }, grain: { value: 0.028 }, time: { value: 0 }
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 res;
      uniform float cameraNear, cameraFar, focusDist, focusRange, maxBlur, vignette, grain, time;
      varying vec2 vUv;
      float linDepth(vec2 uv) {
        float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
        return (2.0 * cameraNear * cameraFar) / (cameraFar + cameraNear - z * (cameraFar - cameraNear));
      }
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        float d = linDepth(vUv);
        vec3 col = texture2D(tColor, vUv).rgb;
        float coc = clamp((d - focusDist) / focusRange, 0.0, 1.0) * maxBlur;
        if (coc > 0.35) {
          vec3 acc = col; float wsum = 1.0;
          for (int i = 0; i < 8; i++) {
            float fi = float(i) + 0.5;
            float r = sqrt(fi / 8.0) * coc;
            float a = fi * 2.39996;
            vec2 o = vec2(cos(a), sin(a)) * r / res;
            float w = linDepth(vUv + o) > d - 0.4 ? 1.0 : 0.2;   // keep the sharp desk from bleeding
            acc += texture2D(tColor, vUv + o).rgb * w; wsum += w;
          }
          col = acc / wsum;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 c = gl_FragColor.rgb;
        c = mix(c, c * c * (3.0 - 2.0 * c), 0.42);
        c = max(c - 0.018, 0.0) * 1.02;                                       // deeper blacks: less milky                          // gentle S-curve
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, 1.24) * vec3(1.03, 1.0, 0.95);                   // a touch of saturation, warm
        vec2 q = (vUv - 0.5) * vec2(res.x / res.y, 1.0);
        c *= 1.0 - vignette * smoothstep(0.35, 0.95, length(q) * 1.15);
        c += (hash(vUv * res + time) - 0.5) * grain;
        gl_FragColor = vec4(c, 1.0);
      }`
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const pscene = new THREE.Scene(); pscene.add(quad);
  const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  function ensure() {
    renderer.getDrawingBufferSize(size);
    if (rt && rt.width === size.x && rt.height === size.y) return;
    if (rt) { rt.depthTexture.dispose(); rt.dispose(); }
    rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 2 });
    rt.depthTexture = new THREE.DepthTexture(size.x, size.y);
    mat.uniforms.tColor.value = rt.texture; mat.uniforms.tDepth.value = rt.depthTexture;
    mat.uniforms.res.value.copy(size);
  }
  return {
    render(scene, cam, t) {
      ensure();
      renderer.setRenderTarget(rt); rawRender(scene, cam); renderer.setRenderTarget(null);
      const u = mat.uniforms;
      u.cameraNear.value = cam.near; u.cameraFar.value = cam.far; u.time.value = t % 100;
      u.maxBlur.value = 3.0 * renderer.getPixelRatio();
      rawRender(pscene, pcam);
    }
  };
}
