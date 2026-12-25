import * as THREE from "three";

// Planet surfaces are drawn once by the GPU into textures when the scene
// loads, instead of shipping large image files or running expensive noise
// shaders every frame.

export const NOISE = /* glsl */ `
  vec3 hash3(vec3 p) {
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }
  float noise(vec3 p) {
    vec3 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(dot(hash3(i), f), dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
          mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)), dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
      mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)), dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
          mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)), dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uKind;
  uniform float uHeight;
  ${NOISE}
  const float PI = 3.14159265;

  float fbm(vec3 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 7; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; }
    return s;
  }
  // Bowl with a raised rim around randomly scattered points.
  float craters(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    float h = 0.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 g = vec3(float(x), float(y), float(z));
      vec3 r = hash3(i + g);
      float d = length(g + 0.5 + r * 0.38 - f);
      float R = 0.16 + 0.24 * fract(r.x * 7.3);
      h += smoothstep(R * 1.25, R, d) * 0.45 - smoothstep(R, R * 0.35, d) * 0.9;
    }
    return h;
  }
  vec3 hex(int c) { return vec3(float((c >> 16) & 255), float((c >> 8) & 255), float(c & 255)) / 255.0; }

  void main() {
    float lon = vUv.x * 2.0 * PI, lat = (vUv.y - 0.5) * PI;
    vec3 n = vec3(-cos(lon) * cos(lat), sin(lat), sin(lon) * cos(lat));
    float s = n.y;
    vec3 c = vec3(0.5);
    float h = 0.5;

    if (uKind > 6.5) {                                      // Earth's clouds, used as an opacity map
      vec3 q = n * vec3(2.0, 3.0, 2.0);
      float w = fbm(q + 1.3 * vec3(fbm(q + 1.0), fbm(q + 4.0), fbm(q + 8.0)));
      c = vec3(smoothstep(0.02, 0.42, w + 0.07 * cos(lat * 6.0)));
    } else if (uKind < 0.5 || uKind > 5.5) {                // Mercury, Moon
      float f = fbm(n * 2.2);
      float k = craters(n * 4.0) * 0.5 + craters(n * 9.0 + 3.0) * 0.32 + craters(n * 19.0 + 9.0) * 0.18;
      h = 0.5 + k * 0.4 + f * 0.35;
      vec3 lo = uKind < 0.5 ? hex(0x5b524b) : hex(0x55575c);
      vec3 hi = uKind < 0.5 ? hex(0xc7b8a8) : hex(0xd2d0cb);
      c = mix(lo, hi, clamp(0.55 + f * 1.1 + k * 0.35, 0.0, 1.0));
    } else if (uKind < 1.5) {                                // Venus
      vec3 q = n * vec3(1.4, 3.2, 1.4);
      float w = fbm(q + 1.8 * vec3(fbm(q + 2.0), fbm(q + 5.0), fbm(q + 9.0)));
      c = mix(hex(0xb9793f), hex(0xf6e2b8), smoothstep(-0.35, 0.4, w + 0.12 * sin(s * 9.0)));
    } else if (uKind < 2.5) {                                // Mars
      float f = fbm(n * 1.7 + 4.0), g = fbm(n * 6.0);
      h = 0.5 + g * 0.6 + craters(n * 7.0) * 0.12;
      c = mix(hex(0x8a4a33), hex(0xe09a6c), smoothstep(-0.28, 0.24, f + g * 0.35));
      c = mix(c, hex(0xeab489), smoothstep(0.1, 0.45, g));
      float cap = abs(s) + g * 0.12;
      c = mix(c, vec3(0.96, 0.95, 0.94), smoothstep(s > 0.0 ? 0.93 : 0.955, s > 0.0 ? 0.96 : 0.98, cap));
    } else if (uKind < 3.5) {                                // Jupiter
      float t = fbm(n * vec3(3.0, 9.0, 3.0));
      float t2 = fbm(n * vec3(9.0, 26.0, 9.0) + t * 2.0);
      float y = s + t * 0.055 + t2 * 0.018;
      float b = sin(y * 21.0) * 0.5 + sin(y * 9.0 + 1.3) * 0.35 + sin(y * 47.0) * 0.15;
      c = mix(hex(0x9a5a35), hex(0xf2e2c6), smoothstep(-0.75, 0.45, b));
      c = mix(c, hex(0xc98d5e), smoothstep(0.15, 0.5, t2) * 0.7);
      c = mix(c, hex(0x8c7f78), smoothstep(0.72, 0.98, abs(s)));
      vec2 d = vec2((vUv.x - 0.34) * 2.0 * cos(lat), vUv.y - 0.378) * vec2(1.0, 1.75);
      float r = length(d) + t2 * 0.012;
      c = mix(c, hex(0xf3e3cb), smoothstep(0.125, 0.09, r));
      float swirl = sin(r * 190.0 + atan(d.y, d.x) * 2.0 + t2 * 5.0) * 0.5 + 0.5;
      c = mix(c, mix(hex(0xb4482c), hex(0xdc7a50), swirl), smoothstep(0.085, 0.07, r));
    } else if (uKind < 4.5) {                                // Saturn
      float t = fbm(n * vec3(2.0, 8.0, 2.0));
      float y = s + t * 0.025;
      float b = sin(y * 17.0) * 0.5 + sin(y * 38.0 + 0.7) * 0.25 + sin(y * 7.0) * 0.25;
      c = mix(hex(0xb8935c), hex(0xf5e4b9), smoothstep(-0.8, 0.7, b));
      c = mix(c, hex(0x9d9a80), smoothstep(0.7, 1.0, s) * 0.6);
    } else {                                                 // Uranus (5.0), Neptune (5.3)
      bool nep = uKind > 5.15;
      float t = fbm(n * vec3(2.0, 7.0, 2.0));
      float b = sin((s + t * 0.05) * (nep ? 13.0 : 6.0)) * 0.5 + 0.5;
      c = nep ? mix(hex(0x2f5fc4), hex(0x6f9df0), 0.3 + b * 0.3 + t * 0.5) : mix(hex(0x86cfd2), hex(0xc4f1ee), b * 0.35 + 0.35 * smoothstep(0.2, 1.0, s));
      if (nep) {
        vec2 d = vec2((vUv.x - 0.4) * 2.0 * cos(lat), vUv.y - 0.38) * vec2(1.0, 2.1);
        c = mix(c, hex(0x1f3f94), smoothstep(0.1, 0.05, length(d) + t * 0.03) * 0.8);
        float streak = fbm(n * vec3(3.0, 34.0, 3.0) + 3.0);
        c = mix(c, vec3(0.95), smoothstep(0.2, 0.42, streak) * smoothstep(0.75, 0.35, abs(s)) * 0.65);
      }
    }
    gl_FragColor = uHeight > 0.5 ? vec4(vec3(clamp(h, 0.0, 1.0)), 1.0) : vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), 1.0);
  }
`;

const KIND = { Mercury: 0, Venus: 1, Mars: 2, Jupiter: 3, Saturn: 4, Uranus: 5, Neptune: 5.3, Moon: 6, Clouds: 7 };
const ROCKY = ["Mercury", "Mars", "Moon"];

export function paintSurfaces(gl, width) {
  const material = new THREE.ShaderMaterial({
    uniforms: { uKind: { value: 0 }, uHeight: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: FRAGMENT,
    depthTest: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new THREE.Scene().add(quad);
  const camera = new THREE.Camera();
  const targets = [];

  const paint = (name, isHeight) => {
    const w = name === "Moon" ? width / 2 : width;
    const target = new THREE.WebGLRenderTarget(w, w / 2, {
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      wrapS: THREE.RepeatWrapping,
      anisotropy: 4,
      // Colour is stored sRGB-encoded so dark tones don't band.
      colorSpace: isHeight ? THREE.NoColorSpace : THREE.SRGBColorSpace,
    });
    material.uniforms.uKind.value = KIND[name];
    material.uniforms.uHeight.value = isHeight ? 1 : 0;
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    targets.push(target);
    return target.texture;
  };

  const previous = gl.getRenderTarget();
  const surfaces = {};
  for (const name of Object.keys(KIND)) {
    surfaces[name] = { map: paint(name, false), bump: ROCKY.includes(name) ? paint(name, true) : null };
  }
  gl.setRenderTarget(previous);
  material.dispose();
  quad.geometry.dispose();

  return { surfaces, dispose: () => targets.forEach((t) => t.dispose()) };
}
