import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Procedural organelle models. Each organelle is merged into one geometry
// with colours stored per vertex, so it costs a single draw call no matter
// how many parts it has. Every model is built with its cut face toward +Z.

export function random(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const shade = (hex, amount) => {
  const c = new THREE.Color(hex);
  return amount >= 0 ? c.lerp(new THREE.Color("#ffffff"), amount) : c.lerp(new THREE.Color("#1a0d20"), -amount);
};

function part(geometry, color, { at, rotate, scale } = {}) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  if (scale) g.scale(...scale);
  if (rotate) g.rotateX(rotate[0]).rotateY(rotate[1]).rotateZ(rotate[2]);
  if (at) g.translate(...at);
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.deleteAttribute("uv");
  return g;
}

const merge = (parts) => mergeGeometries(parts, false);

// A tube with an elliptical cross-section (rx across the path, rz deep)
// swept along a path in the XY plane, with rounded ends. Used for every
// folded-membrane shape: ER sheets, Golgi sacs and cristae.
function ribbon(points, rx, rz, { closed = false, taper = true, radial = 10, steps } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2] || 0)), closed);
  const N = steps || points.length * 5;
  const pos = [], idx = [];
  const tangent = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const c = curve.getPointAt(u);
    curve.getTangentAt(u, tangent);
    const len = Math.hypot(tangent.x, tangent.y) || 1;
    const nx = -tangent.y / len, ny = tangent.x / len;
    const end = Math.min(u, 1 - u) * N;
    const k = closed || !taper ? 1 : Math.sqrt(1 - (1 - Math.min(1, end / 2.2)) ** 2) || 0.02;
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const x = Math.cos(a) * rx * k, z = Math.sin(a) * rz * (0.5 + 0.5 * k);
      pos.push(c.x + nx * x, c.y + ny * x, c.z + z);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j, b = i * radial + ((j + 1) % radial), c = a + radial, d = b + radial;
      idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Half an ellipsoid-ended capsule lying along X, open side facing +Z.
function halfCapsule(length, radius, depth = 1) {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(1e-4, Math.sin(a) * radius), -length / 2 - Math.cos(a) * radius));
  }
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(1e-4, Math.cos(a) * radius), length / 2 + Math.sin(a) * radius));
  }
  return new THREE.LatheGeometry(pts, 20, Math.PI / 2, Math.PI).rotateZ(-Math.PI / 2).scale(1, 1, depth);
}

function stadium(length, radius) {
  const s = new THREE.Shape();
  s.absarc(length / 2, 0, radius, -Math.PI / 2, Math.PI / 2, false);
  s.absarc(-length / 2, 0, radius, Math.PI / 2, (Math.PI * 3) / 2, false);
  return s;
}

function stadiumRing(length, radius, thickness, depth) {
  const s = stadium(length, radius);
  s.holes.push(stadium(length, radius - thickness));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 20 });
}

export function mitochondrion(color) {
  const L = 0.46, R = 0.22;
  const folds = [];
  const n = 8;
  for (let i = 0; i < n; i++) {
    const x = -L / 2 - R * 0.55 + (i / (n - 1)) * (L + R * 1.1);
    const reach = Math.abs(x) > L / 2 ? 0.55 : 1;
    const top = i % 2 === 0;
    folds.push([x - 0.022, top ? 0.13 * reach : -0.13 * reach], [x + 0.022, top ? 0.13 * reach : -0.13 * reach]);
  }
  return merge([
    part(halfCapsule(L, R, 0.9), color),
    part(new THREE.ShapeGeometry(stadium(L, R - 0.02), 16), shade(color, 0.62), { at: [0, 0, -0.012] }),
    part(stadiumRing(L, R, 0.03, 0.02), shade(color, -0.12), { at: [0, 0, -0.012] }),
    part(ribbon(folds, 0.019, 0.05, { steps: 90 }), shade(color, -0.28)),
  ]);
}

export function chloroplast(color) {
  const L = 0.42, R = 0.27;
  const dark = shade("#1f8a4c", 0), mid = shade("#35b368", 0);
  const parts = [
    part(halfCapsule(L, R, 0.7), "#3fae6b"),
    part(new THREE.ShapeGeometry(stadium(L, R - 0.02), 16), shade(color, 0.45), { at: [0, 0, -0.012] }),
    part(stadiumRing(L, R, 0.028, 0.02), "#2b8f55", { at: [0, 0, -0.012] }),
  ];
  const stacks = [[-0.3, 0.02, 3], [-0.14, 0.09, 4], [-0.13, -0.11, 3], [0.04, -0.02, 5], [0.17, 0.11, 3], [0.2, -0.11, 4], [0.33, 0.01, 3]];
  stacks.forEach(([x, y, count]) => {
    for (let k = 0; k < count; k++)
      parts.push(part(new THREE.CylinderGeometry(0.058, 0.058, 0.02, 14), k % 2 ? mid : dark, { at: [x, y + (k - (count - 1) / 2) * 0.026, 0.02] }));
  });
  [[0, 3], [1, 3], [3, 4], [3, 5], [4, 6], [5, 6], [0, 2], [2, 3]].forEach(([a, b]) => {
    const A = stacks[a], B = stacks[b];
    parts.push(part(ribbon([[A[0], A[1]], [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.008], [B[0], B[1]]], 0.007, 0.03, { radial: 6 }), mid));
  });
  return merge(parts);
}

// Envelope with nuclear pores and a wedge removed to show the chromatin.
export function nucleus(color, r) {
  const wedge = Math.PI * 0.62;
  const parts = [
    part(new THREE.SphereGeometry(r, 56, 36, wedge, Math.PI * 2 - wedge), color),
    part(new THREE.SphereGeometry(r * 0.94, 48, 32), shade(color, -0.3)),
  ];
  // Double envelope: rounded lips along the two cut edges.
  [0, wedge].forEach((phi) => {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const th = 0.03 + (i / 24) * (Math.PI - 0.06), k = r * 0.985;
      pts.push(new THREE.Vector3(-k * Math.cos(phi) * Math.sin(th), k * Math.cos(th), k * Math.sin(phi) * Math.sin(th)));
    }
    parts.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r * 0.034, 8), shade(color, 0.4)));
  });
  const n = 70;
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y);
    const dir = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q);
    let phi = Math.atan2(dir.z, -dir.x);
    if (phi < 0) phi += Math.PI * 2;
    if (phi < wedge + 0.12 || phi > Math.PI * 2 - 0.12) continue;
    const ring = new THREE.TorusGeometry(r * 0.042, r * 0.016, 6, 10);
    ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir));
    parts.push(part(ring, shade(color, -0.42), { at: dir.multiplyScalar(r * 1.003).toArray() }));
  }
  // Loose chromatin threads across the exposed interior.
  const rand = random(77);
  for (let t = 0; t < 7; t++) {
    const pts = [];
    let phi = wedge * (0.12 + rand() * 0.75), th = 0.5 + rand() * 2.1;
    for (let i = 0; i < 9; i++) {
      phi = THREE.MathUtils.clamp(phi + (rand() - 0.5) * 0.75, 0.14, wedge - 0.14);
      th = THREE.MathUtils.clamp(th + (rand() - 0.5) * 0.7, 0.35, 2.75);
      const k = r * (0.945 + rand() * 0.02);
      pts.push(new THREE.Vector3(-k * Math.cos(phi) * Math.sin(th), k * Math.cos(th), k * Math.sin(phi) * Math.sin(th)));
    }
    parts.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, r * 0.022, 6), shade(color, 0.55)));
  }
  return merge(parts);
}

// Folded sheets wrapping part-way round the nucleus.
export function roughERSheets(color, r, gap = 0.135) {
  const parts = [], surface = [];
  for (let layer = 0; layer < 5; layer++) {
    const R = r * 1.13 + layer * gap;
    const a0 = 1.95 + layer * 0.05, a1 = 4.0 - layer * 0.09;
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * (i / 16);
      const wob = Math.sin(i * 1.15 + layer * 1.4) * 0.028;
      pts.push([Math.cos(a) * (R + wob), Math.sin(a) * (R + wob)]);
      if (i > 0 && i < 16)
        for (const side of [-1, 1])
          for (const z of [0.2, 0.03, -0.13]) surface.push([Math.cos(a + z * 0.1) * (R + wob + side * 0.05), Math.sin(a + z * 0.1) * (R + wob + side * 0.05), z + 0.02 * side]);
    }
    parts.push(part(ribbon(pts, 0.036, 0.27, { steps: 80 }), shade(color, layer % 2 ? 0.1 : -0.06)));
  }
  return { geometry: merge(parts), ribosomes: surface };
}

export function smoothERTubes(color) {
  const nodes = [[0, 0, 0], [0.34, 0.16, 0.04], [0.62, 0, 0], [0.22, 0.44, 0], [0.55, 0.46, 0.05], [0.86, 0.3, 0], [-0.16, 0.28, 0], [0.9, -0.12, 0], [0.38, -0.2, 0]];
  const links = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [2, 5], [3, 6], [6, 0], [2, 7], [5, 7], [0, 8], [8, 2], [1, 4]];
  const parts = links.map(([a, b], i) => {
    const A = nodes[a], B = nodes[b], k = (i % 2 ? 1 : -1) * 0.06;
    const mid = new THREE.Vector3((A[0] + B[0]) / 2 + k, (A[1] + B[1]) / 2 + k, (A[2] + B[2]) / 2 + 0.05);
    return part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...A), mid, new THREE.Vector3(...B)]), 14, 0.052, 10), shade(color, (i % 3) * 0.08));
  });
  nodes.forEach((n) => parts.push(part(new THREE.SphereGeometry(0.075, 14, 12), color, { at: n })));
  return merge(parts).translate(-0.37, -0.12, 0);
}

export function golgiStack(color) {
  const parts = [];
  for (let i = 0; i < 6; i++) {
    const half = 0.5 - Math.abs(i - 2.3) * 0.045;
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const u = (k / 10) * 2 - 1;
      pts.push([u * half, i * 0.098 + u * u * 0.17]);
    }
    parts.push(part(ribbon(pts, 0.034, 0.21, { steps: 40 }), shade(color, 0.3 - i * 0.09)));
    // Swollen rims where vesicles pinch off.
    [-1, 1].forEach((s) => parts.push(part(new THREE.SphereGeometry(0.054, 14, 12), shade(color, 0.3 - i * 0.09), { scale: [1, 0.9, 2.2], at: [s * half, i * 0.098 + 0.17, 0] })));
  }
  [[-0.62, 0.42, 0.07], [0.63, 0.5, 0.075], [-0.3, 0.86, 0.06], [0.12, 0.8, 0.08], [0.42, 0.88, 0.055], [0.7, 0.18, 0.05], [-0.1, -0.16, 0.055], [0.28, -0.13, 0.045]].forEach(([x, y, r]) =>
    parts.push(part(new THREE.SphereGeometry(r, 16, 12), shade(color, 0.2), { at: [x, y, 0.05] }))
  );
  return merge(parts).translate(0, -0.35, 0);
}

export function centriolePair(color) {
  const barrel = () => {
    const parts = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      for (let k = 0; k < 3; k++) {
        const r = 0.085 + k * 0.021, t = a + k * 0.17;
        parts.push(part(new THREE.CylinderGeometry(0.0125, 0.0125, 0.34, 7), shade(color, k * 0.18), { at: [Math.cos(t) * r, 0, Math.sin(t) * r] }));
      }
    }
    return merge(parts);
  };
  return merge([barrel().rotateX(1.0).rotateZ(0.35), barrel().rotateZ(Math.PI / 2 + 0.35).translate(0.3, 0.02, 0)]);
}

export function lysosomes(color, spots) {
  const rand = random(31);
  const parts = [];
  spots.forEach(([x, y, z, r]) => {
    parts.push(part(new THREE.SphereGeometry(r, 24, 18), color, { at: [x, y, z] }));
    for (let i = 0; i < 12; i++) {
      const d = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() * 0.6).normalize().multiplyScalar(r * 0.96);
      parts.push(part(new THREE.SphereGeometry(r * (0.1 + rand() * 0.1), 8, 6), shade(color, -0.4), { at: [x + d.x, y + d.y, z + d.z] }));
    }
  });
  return merge(parts);
}

/* ---- Cell bodies ------------------------------------------------------ */

// A soft, slightly irregular outline so the animal cell isn't a perfect ball.
const lobes = (a) => 1 + 0.035 * Math.sin(a * 3 + 0.6) + 0.025 * Math.sin(a * 5 + 2) + 0.015 * Math.sin(a * 8);

function bowl(profile, wobble, color) {
  const g = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(Math.max(x, 1e-4), y)), 96).rotateX(Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = wobble(Math.atan2(p.getY(i), p.getX(i)));
    p.setXY(i, p.getX(i) * k * 1.12, p.getY(i) * k);
  }
  g.computeVertexNormals();
  return part(g, color);
}

export const ANIMAL_R = 2.85;

export function animalBody(membraneColor) {
  const R = ANIMAL_R, D = 1.75, T = 0.13;
  const outer = [], rim = [], floor = [];
  for (let i = 0; i <= 26; i++) {
    const a = (i / 26) * (Math.PI / 2);
    outer.push([Math.sin(a) * R, -Math.cos(a) * D]);
  }
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    rim.push([R - T / 2 + Math.cos(a) * (T / 2), Math.sin(a) * (T / 2)]);
  }
  rim.push([R - T, -0.12]);
  for (let i = 0; i <= 20; i++) {
    const u = 1 - i / 20;
    floor.push([u * (R - T + 0.01), -0.52 + 0.45 * u ** 5]);
  }
  return {
    membrane: merge([bowl(outer, lobes, shade(membraneColor, -0.1)), bowl(rim, lobes, shade(membraneColor, 0.3))]),
    cytoplasm: bowl(floor, lobes, "#ffffff"),
  };
}

function roundedPoly(w, h, bow, r, inset = 0) {
  // Brick-like plant cell outline with gently bowed sides.
  const s = new THREE.Shape();
  const x = w / 2 - inset, y = h / 2 - inset, q = Math.max(0.05, r - inset * 0.7);
  s.moveTo(-x + q, -y);
  s.quadraticCurveTo(0, -y - bow, x - q, -y);
  s.quadraticCurveTo(x, -y, x, -y + q);
  s.quadraticCurveTo(x + bow, 0, x, y - q);
  s.quadraticCurveTo(x, y, x - q, y);
  s.quadraticCurveTo(0, y + bow, -x + q, y);
  s.quadraticCurveTo(-x, y, -x, y - q);
  s.quadraticCurveTo(-x - bow, 0, -x, -y + q);
  s.quadraticCurveTo(-x, -y, -x + q, -y);
  return s;
}

export const PLANT_SIZE = [6.7, 5.3];

export function plantBody(wallColor, membraneColor) {
  const [w, h] = PLANT_SIZE;
  const frame = (a, b, front, depth, bevel) => {
    const s = roundedPoly(w, h, 0.22, 0.85, a);
    s.holes.push(roundedPoly(w, h, 0.22, 0.85, b));
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 24 }).translate(0, 0, front - depth);
  };
  const plate = (inset, z, depth, bevel) =>
    new THREE.ExtrudeGeometry(roundedPoly(w, h, 0.22, 0.85, inset), { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 }).translate(0, 0, z - depth);
  return {
    wall: merge([
      part(frame(0.05, 0.3, 0.1, 1.9, 0.05), shade(wallColor, 0.32)),
      part(plate(0.1, -1.55, 0.35, 0.1), shade(wallColor, 0.05)),
    ]),
    membrane: part(frame(0.375, 0.43, 0.05, 1.5, 0.025), shade(membraneColor, 0.18)),
    cytoplasm: part(plate(0.46, -0.5, 0.9, 0.02), "#ffffff"),
  };
}

export function vacuoleShape([rx, ry, rz]) {
  const g = new THREE.SphereGeometry(1, 64, 48);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = Math.atan2(y, x);
    const k = 1 + 0.05 * Math.sin(a * 2 + 1) + 0.04 * Math.sin(a * 3) * (1 - z * z);
    // Superellipse, so it fills the cell the way a turgid vacuole does.
    const f = Math.pow(Math.abs(x) ** 2.7 + Math.abs(y) ** 2.7 + Math.abs(z) ** 2.7, -1 / 2.7);
    p.setXYZ(i, x * f * rx * k, y * f * ry * k, z * f * rz);
  }
  g.computeVertexNormals();
  return part(g, "#ffffff");
}
