import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { PLANETS } from "./data";
import { NOISE, paintSurfaces } from "./surfaces";
import { getQuality, prefersReducedMotion } from "../../lib/quality";

const HOME = new THREE.Vector3(0, 23, 38);
const SUN_RADIUS = 2;

function Sun() {
  const surface = useRef();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const glow = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,214,140,1)");
    g.addColorStop(0.26, "rgba(255,176,80,.75)");
    g.addColorStop(0.42, "rgba(255,130,45,.24)");
    g.addColorStop(0.7, "rgba(255,110,40,.06)");
    g.addColorStop(1, "rgba(255,100,30,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);

  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.1);
  });

  return (
    <group>
      <mesh ref={surface}>
        <sphereGeometry args={[SUN_RADIUS, 48, 48]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={`varying vec3 vP; varying vec3 vN; varying vec3 vV;
            void main() { vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`}
          fragmentShader={`precision highp float; varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float uTime; ${NOISE}
            void main() {
              vec3 p = vP * 1.6;
              float n = noise(p + uTime * 0.12) + 0.5 * noise(p * 2.7 - uTime * 0.17) + 0.28 * noise(p * 6.5 + uTime * 0.3);
              float rim = pow(clamp(dot(vN, vV), 0.0, 1.0), 0.5);
              vec3 c = mix(vec3(0.93, 0.33, 0.05), vec3(1.0, 0.8, 0.36), smoothstep(-0.55, 0.5, n));
              c = mix(c, vec3(1.0, 0.96, 0.8), smoothstep(0.3, 0.85, n));
              gl_FragColor = vec4(mix(vec3(1.0, 0.45, 0.1), c, rim) * 1.05, 1.0);
            }`}
        />
      </mesh>
      <sprite scale={13}>
        <spriteMaterial map={glow} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
      <pointLight color="#fff3dc" intensity={3.4} decay={0} />
    </group>
  );
}

// The orbit path, brightest just behind the planet so you can read which
// way it is travelling.
function Orbit({ radius, color, angle }) {
  const { geometry, material } = useMemo(() => {
    const N = 256;
    const pos = new Float32Array(N * 3);
    const a = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const t = (i / (N - 1)) * Math.PI * 2;
      pos.set([Math.cos(t) * radius, 0, -Math.sin(t) * radius], i * 3);
      a[i] = i / (N - 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute("a", new THREE.BufferAttribute(a, 1));
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uHead: { value: 0 }, uColor: { value: new THREE.Color(color) } },
      vertexShader: "attribute float a; varying float vA; void main() { vA = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying float vA; uniform float uHead; uniform vec3 uColor;
        void main() { float d = fract(uHead - vA); gl_FragColor = vec4(uColor, 0.13 + 0.75 * pow(1.0 - d, 5.0)); }`,
    });
    return { geometry, material };
  }, [radius, color]);

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useFrame(() => {
    const turns = angle.current / (Math.PI * 2);
    material.uniforms.uHead.value = turns - Math.floor(turns);
  });

  return <line geometry={geometry} material={material} />;
}

function Atmosphere({ size, color, strength = 1 }) {
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } }), [color, strength]);
  return (
    <mesh scale={size * 1.09}>
      <sphereGeometry args={[1, 48, 48]} />
      <shaderMaterial
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`varying vec3 vN; varying vec3 vV; varying vec3 vSun;
          void main() { vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal);
            vV = normalize(cameraPosition - w.xyz); vSun = normalize(-w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`}
        fragmentShader={`varying vec3 vN; varying vec3 vV; varying vec3 vSun; uniform vec3 uColor; uniform float uStrength;
          void main() { float edge = clamp(-dot(vN, vV) / 0.4, 0.0, 1.0);
            float day = smoothstep(-0.35, 0.45, dot(vN, vSun));
            gl_FragColor = vec4(uColor, pow(edge, 2.2) * day * uStrength); }`}
      />
    </mesh>
  );
}

function SaturnRings({ size }) {
  const mesh = useRef();
  const inner = size * 1.25;
  const outer = size * 2.3;
  const uniforms = useMemo(
    () => ({ uInner: { value: inner }, uOuter: { value: outer }, uSize: { value: size }, uCentre: { value: new THREE.Vector3() } }),
    [inner, outer, size]
  );
  useFrame(() => mesh.current?.getWorldPosition(uniforms.uCentre.value));

  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[inner, outer, 128]} />
      <shaderMaterial
        side={THREE.DoubleSide}
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`varying vec3 vW; varying float vR;
          void main() { vR = length(position.xy); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`}
        fragmentShader={`precision highp float; varying vec3 vW; varying float vR; uniform float uInner, uOuter, uSize; uniform vec3 uCentre; ${NOISE}
          void main() {
            float t = (vR - uInner) / (uOuter - uInner);
            float grain = noise(vec3(t * 60.0, 1.0, 2.0)) * 0.5 + noise(vec3(t * 170.0, 5.0, 2.0)) * 0.35;
            float d = smoothstep(0.0, 0.06, t) * (0.35 + 0.6 * smoothstep(0.16, 0.26, t));
            d *= 1.0 - 0.93 * smoothstep(0.665, 0.68, t) * smoothstep(0.735, 0.72, t);   // Cassini Division
            d *= 1.0 - 0.3 * step(0.73, t);
            d *= 1.0 - 0.8 * smoothstep(0.905, 0.912, t) * smoothstep(0.93, 0.923, t);  // Encke Gap
            d *= smoothstep(1.0, 0.985, t) * (0.85 + grain);
            // Planet's shadow: does the line from here to the Sun hit the sphere?
            vec3 dir = normalize(-vW), oc = vW - uCentre;
            float b = dot(oc, dir), disc = b * b - (dot(oc, oc) - uSize * uSize);
            float lit = (b < 0.0) ? 1.0 - smoothstep(-0.12, 0.12, disc) * 0.92 : 1.0;
            vec3 c = mix(vec3(0.42, 0.33, 0.23), vec3(0.82, 0.72, 0.55), clamp(0.35 + t * 0.6 + grain, 0.0, 1.0));
            gl_FragColor = vec4(c * lit, clamp(d, 0.0, 0.95));
          }`}
      />
    </mesh>
  );
}

function AsteroidBelt({ count }) {
  const ref = useRef();
  useEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 10.9 + (Math.random() + Math.random() - 1) * 0.65;
      o.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 0.35, Math.sin(a) * r);
      o.rotation.set(Math.random() * 6, Math.random() * 6, 0);
      o.scale.set(1, 0.6 + Math.random() * 0.5, 0.7 + Math.random() * 0.5).multiplyScalar(0.01 + Math.random() ** 3 * 0.022);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count]);
  return (
    <instancedMesh ref={ref} args={[null, null, count]} raycast={() => null}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#9a8a78" roughness={1} />
    </instancedMesh>
  );
}

function EarthSurface({ segments, clouds }) {
  const cloudLayer = useRef();
  useFrame((_, dt) => { cloudLayer.current.rotation.y += Math.min(dt, 0.1) * 0.012; });
  const [day, night] = useTexture(["/textures/earth.webp", "/textures/earth-night.webp"]);
  day.colorSpace = night.colorSpace = THREE.SRGBColorSpace;
  day.anisotropy = 4;
  // City lights only show on the side facing away from the Sun.
  const patch = useMemo(
    () => (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
         #if NUM_POINT_LIGHTS > 0
           float city = smoothstep(0.08, 0.6, totalEmissiveRadiance.r);
           totalEmissiveRadiance = vec3(1.0, 0.72, 0.38) * city * smoothstep(0.12, -0.18, dot(normal, normalize(pointLights[0].position - geometryPosition)));
         #endif`
      );
    },
    []
  );
  return (
    <group rotation-y={2.2}>
      <mesh>
        <sphereGeometry args={[0.75, segments, segments]} />
        <meshStandardMaterial map={day} roughness={0.7} emissiveMap={night} emissive="#ffffff" emissiveIntensity={1.6} onBeforeCompile={patch} />
      </mesh>
      <mesh ref={cloudLayer} scale={1.012}>
        <sphereGeometry args={[0.75, segments, segments]} />
        <meshStandardMaterial alphaMap={clouds} transparent depthWrite={false} opacity={0.85} roughness={1} />
      </mesh>
    </group>
  );
}

// Starting positions, spread out so every planet is in view at first.
const START = { Mercury: 0.4, Venus: 2.5, Earth: 5.6, Mars: 3.5, Jupiter: 0.75, Saturn: 2.75, Uranus: 1.85, Neptune: 0.2 };

const ATMOSPHERE = { Venus: ["#ffdca0", 0.6], Earth: ["#6db6ff", 1], Mars: ["#ffb48c", 0.1], Uranus: ["#a8f4f4", 0.45], Neptune: ["#6f9cff", 0.6] };

function Planet({ planet, surfaces, clock, positions, selected, onSelect, showLabel }) {
  const group = useRef();
  const spin = useRef();
  const moon = useRef();
  const angle = useRef(0);
  const start = useMemo(() => START[planet.name], [planet.distance]);
  const { segments } = getQuality();
  const surface = surfaces[planet.name];

  // Priority -1: planets move before the camera follows them.
  useFrame((_, dt) => {
    const t = clock.current;
    angle.current = start + t * planet.speed;
    // Counter-clockwise seen from above the Sun's north pole, as in reality.
    group.current.position.set(Math.cos(angle.current) * planet.distance, 0, -Math.sin(angle.current) * planet.distance);
    positions[planet.name].copy(group.current.position);
    if (!clock.paused) spin.current.rotation.y += Math.min(dt, 0.1) * 0.25;
    if (moon.current) moon.current.rotation.y = t * 3;
  }, -1);

  const pointer = {
    onClick: (e) => { e.stopPropagation(); onSelect(planet.name); },
    onPointerOver: (e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; },
    onPointerOut: () => { document.body.style.cursor = "auto"; },
  };

  return (
    <>
      <Orbit radius={planet.distance} color={planet.color} angle={angle} />
      <group ref={group}>
        <group rotation-z={-planet.tilt}>
          <group ref={spin}>
            {planet.name === "Earth" ? (
              <EarthSurface segments={segments} clouds={surfaces.Clouds.map} />
            ) : (
              <mesh>
                <sphereGeometry args={[planet.size, segments, segments]} />
                <meshStandardMaterial map={surface.map} bumpMap={surface.bump} bumpScale={surface.bump ? 2.2 : 0} roughness={0.92} />
              </mesh>
            )}
          </group>
          {planet.name === "Saturn" && <SaturnRings size={planet.size} />}
        </group>
        {ATMOSPHERE[planet.name] && <Atmosphere size={planet.size} color={ATMOSPHERE[planet.name][0]} strength={ATMOSPHERE[planet.name][1]} />}

        {/* Larger invisible target, so small planets are easy to tap. */}
        <mesh {...pointer}>
          <sphereGeometry args={[Math.max(planet.size * 1.15, 0.85), 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {planet.name === "Earth" && (
          <group ref={moon}>
            <mesh position={[1.45, 0.08, 0]}>
              <sphereGeometry args={[0.2, 24, 24]} />
              <meshStandardMaterial map={surfaces.Moon.map} bumpMap={surfaces.Moon.bump} bumpScale={1.5} roughness={1} />
            </mesh>
          </group>
        )}

        {showLabel && !selected && (
          <Html position={[0, planet.size + 0.45, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
            <span className="scene-label">{planet.name}</span>
          </Html>
        )}
      </group>
    </>
  );
}

// Flies to the selected planet, then keeps pace with it while leaving the
// student free to orbit and zoom.
function CameraRig({ selected, positions }) {
  const controls = useRef();
  const { camera, size } = useThree();
  const flight = useRef(null);
  const last = useRef(new THREE.Vector3());
  const planet = PLANETS.find((p) => p.name === selected);
  const first = useRef(true);

  useEffect(() => {
    if (first.current && !planet) { first.current = false; return; }
    first.current = false;
    if (planet) last.current.copy(positions[planet.name]);
    flight.current = { t: 0, from: camera.position.clone(), target: controls.current.target.clone() };
  }, [planet, camera, positions]);

  // Keep the subject clear of the details panel.
  useEffect(() => {
    if (planet) {
      const wide = size.width >= 768;
      camera.setViewOffset(size.width, size.height, wide ? 170 : 0, wide ? 0 : size.height * 0.17, size.width, size.height);
    } else {
      camera.clearViewOffset();
    }
  }, [planet, size, camera]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    const f = flight.current;
    const goalTarget = planet ? positions[planet.name] : ORIGIN;

    if (f) {
      f.t = prefersReducedMotion() ? 1 : Math.min(1, f.t + Math.min(dt, 0.05) / 1.6);
      const e = f.t * f.t * (3 - 2 * f.t);
      const goal = TMP;
      if (planet) {
        // Approach from the lit side, slightly above.
        const reach = planet.size * (planet.name === "Saturn" ? 6.4 : 4.6) * (size.width < size.height ? 1.35 : 1);
        goal.copy(goalTarget).normalize().negate().applyAxisAngle(UP, 0.85).setY(0.34).normalize().multiplyScalar(reach).add(goalTarget);
      } else {
        goal.copy(HOME).multiplyScalar(size.width < size.height ? 1.35 : 1);
      }
      camera.position.lerpVectors(f.from, goal, e);
      camera.position.y += Math.sin(Math.PI * e) * 5; // arc over the Sun rather than through it
      c.target.lerpVectors(f.target, goalTarget, e);
      if (f.t >= 1) flight.current = null;
    } else if (planet) {
      TMP.subVectors(goalTarget, last.current);
      camera.position.add(TMP);
      c.target.copy(goalTarget);
    }
    last.current.copy(goalTarget);
    c.update();
  });

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      enableDamping
      minDistance={planet ? planet.size * 1.8 : 5}
      maxDistance={75}
      onStart={() => { flight.current = null; }}
    />
  );
}
const UP = new THREE.Vector3(0, 1, 0);
const ORIGIN = new THREE.Vector3();
const TMP = new THREE.Vector3();

export default function Scene({ speed, paused, selected, onSelect, showLabels, clock }) {
  const gl = useThree((s) => s.gl);
  const quality = getQuality();
  const painted = useMemo(() => paintSurfaces(gl, quality.texture), [gl, quality.texture]);
  const positions = useMemo(() => Object.fromEntries(PLANETS.map((p) => [p.name, new THREE.Vector3()])), []);
  clock.paused = paused;

  useFrame((_, dt) => {
    if (!paused) clock.current += Math.min(dt, 0.1) * speed;
  }, -2);

  return (
    <>
      <color attach="background" args={["#02090c"]} />
      <ambientLight intensity={0.16} color="#9fc4ff" />
      <Stars radius={110} depth={60} count={quality.low ? 1800 : 4500} factor={4} saturation={0.25} fade speed={0.3} />
      <Sun />
      <AsteroidBelt count={quality.low ? 350 : 1100} />
      {PLANETS.map((p) => (
        <Planet
          key={p.name} planet={p} surfaces={painted.surfaces} clock={clock} positions={positions}
          selected={selected === p.name} onSelect={onSelect} showLabel={showLabels}
        />
      ))}
      <CameraRig selected={selected} positions={positions} />
    </>
  );
}
