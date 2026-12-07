"use client";
import { Environment, Lightformer, MeshReflectorMaterial, MeshTransmissionMaterial, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// ---------------------------------------------------------------------------
// Halune: a faceted amber perfume flask on wet obsidian, standing in still
// water at dusk. Scroll (p: 0..1) drives a five-chapter camera move: the stone,
// the brass cap lifting off, a veil of mist, a close-up of the etched glass,
// and a pull-back for the product. Everything is built in code: no assets.
// ---------------------------------------------------------------------------

// Flask dimensions (scene units). The flask stands on the stone at y = 0.
const W = 1.0; // width
const D = 0.46; // depth
const H = 1.15; // straight body height
const B = 0.07; // chamfer
const TOP = H + 2 * B; // top of the glass
const COLLAR_H = 0.07;
const CAP_H = 0.36;

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ------------------------------- geometry ----------------------------------

// Rectangle with chamfered corners (curveSegments 1 turns the rounded corner
// into a single facet), extruded upward from y = 0.
function facetedPrism(w: number, d: number, h: number, chamfer: number, corner: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2, r = corner;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: h,
    bevelEnabled: chamfer > 0,
    bevelThickness: chamfer,
    bevelSize: chamfer,
    bevelSegments: 1,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox!.min.y, 0);
  g.computeVertexNormals(); // non-indexed: flat normals = crisp crystal facets
  return g;
}

// A low, wet obsidian stone with a flattened top for the flask to stand on.
function stoneGeometry() {
  // welded, so normals are shared and the stone reads as smooth polished rock
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 5));
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 4.1 + v.z * 2.3) * 0.05 + Math.sin(v.z * 6.7 - v.y * 3.1) * 0.035 + Math.sin(v.x * 11 + v.y * 7) * 0.012;
    v.multiplyScalar(1 + n);
    if (v.y > 0.72) v.y = 0.72 + (v.y - 0.72) * 0.15; // flat-ish top
    p.setXYZ(i, v.x * 1.55, v.y * 0.42, v.z * 1.25);
  }
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox!.max.y + 0.005, 0);
  return g;
}

// ------------------------------- textures ----------------------------------

// The etched label, drawn on a canvas at runtime.
function labelTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 600;
  const x = c.getContext("2d")!;
  x.strokeStyle = "rgba(255,246,232,.9)";
  x.fillStyle = "rgba(255,246,232,.95)";
  x.lineWidth = 3;
  x.strokeRect(14, 14, 484, 572);
  x.lineWidth = 1.2;
  x.strokeRect(28, 28, 456, 544);
  // eight-point mark
  x.save();
  x.translate(256, 132);
  for (let k = 0; k < 8; k++) {
    x.rotate(Math.PI / 4);
    x.beginPath();
    x.moveTo(0, 8);
    x.lineTo(0, k % 2 ? 26 : 40);
    x.stroke();
  }
  x.beginPath();
  x.arc(0, 0, 5, 0, Math.PI * 2);
  x.fill();
  x.restore();
  x.textAlign = "center";
  const spaced = (t: string, y: number, font: string, gap: number) => {
    x.font = font;
    (x as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = gap + "px";
    x.fillText(t, 256 + gap / 2, y);
  };
  spaced("HALUNE", 268, "400 76px Georgia, 'Times New Roman', serif", 14);
  x.fillRect(196, 300, 120, 1.5);
  spaced("EAU DE PARFUM", 352, "500 22px Georgia, serif", 8);
  spaced("N°7 — AMBER HOUR", 404, "italic 26px Georgia, serif", 2);
  spaced("100 ML · 3.4 FL OZ", 520, "500 18px Georgia, serif", 6);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Soft round sprite for mist particles.
function softDot() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// --------------------------------- sky -------------------------------------

function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          top: { value: new THREE.Color("#0d1030") },
          mid: { value: new THREE.Color("#4b3263") },
          low: { value: new THREE.Color("#f2a35e") },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 top; uniform vec3 mid; uniform vec3 low;
          varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 c = mix(low, mid, smoothstep(-0.02, 0.12, h));
            c = mix(c, top, smoothstep(0.12, 0.55, h));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  const glow = useMemo(() => softDot(), []);
  return (
    <>
      <mesh material={mat}>
        <sphereGeometry args={[60, 32, 16]} />
      </mesh>
      {/* low sun and its halo on the horizon */}
      <mesh position={[3, 1.3, -40]}>
        <circleGeometry args={[2.2, 48]} />
        <meshBasicMaterial color="#ffe2b0" toneMapped={false} fog={false} />
      </mesh>
      <sprite position={[3, 1.3, -39.5]} scale={[22, 22, 1]}>
        <spriteMaterial map={glow} color="#ffb46a" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
    </>
  );
}

// -------------------------------- flask ------------------------------------

// Seeded random particle settings, so the mist looks the same on every visit.
function mistSeeds(n: number) {
  let s = 11;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => ({ off: r(), sx: r() - 0.5, sy: r() - 0.5, sz: r() - 0.5, sp: 0.7 + r() * 0.6 }));
}

function Flask({ p }: { p: MotionValue<number> }) {
  const geo = useMemo(
    () => ({
      glass: facetedPrism(W, D, H, B, 0.17),
      liquid: facetedPrism(W - 0.3, D - 0.24, H * 0.74, 0, 0.1),
      label: labelTexture(),
      dot: softDot(),
    }),
    [],
  );
  const brass = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#d9aa5a", metalness: 0.85, roughness: 0.38, flatShading: true, envMapIntensity: 1.8 }),
    [],
  );
  const root = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Group>(null);
  const mist = useRef<THREE.Points>(null);

  // mist particles: seeded offsets so every visit looks the same
  const N = 700;
  const seeds = useMemo(() => mistSeeds(N), []);
  const initial = useMemo(() => new Float32Array(N * 3), []);
  const nozzle = useMemo(() => new THREE.Vector3(0.04, TOP + COLLAR_H + 0.07, 0), []);

  useFrame(({ clock }) => {
    const v = p.get();
    const t = clock.elapsedTime;

    if (root.current) {
      // a slow turn while idle, and a quarter turn through the mist and glass chapters
      root.current.rotation.y = -0.4 + smooth(0.36, 0.62, v) * 0.55 - smooth(0.78, 0.95, v) * 0.35 + Math.sin(t * 0.3) * 0.03;
    }

    // the brass cap lifts and turns, then settles back for the last chapter
    const lift = smooth(0.2, 0.33, v) * (1 - smooth(0.8, 0.92, v));
    if (cap.current) {
      cap.current.position.y = TOP + COLLAR_H + lift * 0.62;
      cap.current.rotation.y = lift * 2.4;
      cap.current.rotation.z = lift * 0.12;
    }

    // mist: a soft cone from the atomiser, only in the mist chapter
    const spray = smooth(0.4, 0.46, v) * (1 - smooth(0.56, 0.63, v));
    if (mist.current) {
      const m = mist.current.material as THREE.PointsMaterial;
      m.opacity = spray * 0.32;
      mist.current.visible = spray > 0.01;
      const attr = mist.current.geometry.attributes.position as THREE.BufferAttribute;
      const positions = attr.array as Float32Array;
      for (let i = 0; i < N; i++) {
        const sd = seeds[i];
        const age = (t * 0.42 * sd.sp + sd.off) % 1;
        const d = age * 1.6;
        positions[i * 3] = nozzle.x + d * 1.0 + sd.sx * age * 1.1;
        positions[i * 3 + 1] = nozzle.y + d * 0.18 + sd.sy * age * 0.9 + age * age * 0.35;
        positions[i * 3 + 2] = nozzle.z + d * 0.35 + sd.sz * age * 1.1;
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group ref={root}>
      {/* crystal flask: refraction, slight chromatic dispersion, thick-glass feel */}
      <mesh geometry={geo.glass} castShadow>
        <MeshTransmissionMaterial
          backside
          samples={6}
          resolution={512}
          thickness={0.45}
          roughness={0.03}
          ior={1.52}
          chromaticAberration={0.06}
          anisotropy={0.2}
          distortion={0.05}
          distortionScale={0.2}
          temporalDistortion={0}
          color="#fff3e3"
        />
      </mesh>
      {/* amber juice inside */}
      <mesh geometry={geo.liquid} position={[0, B + 0.12, 0]}>
        <meshPhysicalMaterial color="#c06a1c" emissive="#4a1d03" emissiveIntensity={0.5} roughness={0.06} clearcoat={1} />
      </mesh>
      {/* etched label on the front face */}
      <mesh position={[0, B + H * 0.5, D / 2 + B + 0.003]}>
        <planeGeometry args={[0.62, 0.73]} />
        <meshStandardMaterial map={geo.label} transparent roughness={0.4} metalness={0.2} depthWrite={false} />
      </mesh>
      {/* brass collar and atomiser stem */}
      <mesh position={[0, TOP + COLLAR_H / 2, 0]} material={brass}>
        <cylinderGeometry args={[0.17, 0.18, COLLAR_H, 8]} />
      </mesh>
      <mesh position={[0, TOP + COLLAR_H + 0.05, 0]} material={brass}>
        <cylinderGeometry args={[0.03, 0.03, 0.1, 12]} />
      </mesh>
      {/* faceted brass cap with a small finial */}
      <group ref={cap} position={[0, TOP + COLLAR_H, 0]}>
        <mesh position={[0, CAP_H / 2, 0]} material={brass} castShadow>
          <cylinderGeometry args={[0.2, 0.235, CAP_H, 8]} />
        </mesh>
        <mesh position={[0, CAP_H + 0.07, 0]} material={brass}>
          <octahedronGeometry args={[0.085, 0]} />
        </mesh>
      </group>
      {/* mist */}
      <points ref={mist} visible={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[initial, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={geo.dot}
          color="#ffe8cc"
          size={0.26}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

// ------------------------------- camera ------------------------------------

// Five chapter shots: [scroll stop, camera position, look-at target].
// Between stops the camera eases; each shot holds for a while around its stop.
const SHOTS: [number, [number, number, number], [number, number, number]][] = [
  [0.04, [-1.3, 1.05, 6.4], [-1.45, 0.85, 0]], // the stone: wide, flask on the right
  [0.26, [1.1, 1.75, 4.3], [1.05, 1.45, 0]], // the cap: higher, flask on the left
  [0.47, [0.75, 1.55, 4.7], [1.2, 1.4, 0]], // the mist: flask left, the cloud drifts right
  [0.67, [0.85, 0.95, 2.85], [0.6, 0.75, 0]], // the glass: close on the label
  [0.9, [-0.9, 1.15, 5.2], [-1.2, 0.95, 0]], // the ritual: pull back, flask on the right of the copy
];

function CameraRig({ p }: { p: MotionValue<number> }) {
  useFrame(({ camera, clock }) => {
    const v = p.get();
    let i = 0;
    while (i < SHOTS.length - 2 && v > SHOTS[i + 1][0]) i++;
    const [a, pa, ta] = SHOTS[i];
    const [b, pb, tb] = SHOTS[i + 1];
    // hold near each stop, move in between
    const k = smooth(a + (b - a) * 0.25, b - (b - a) * 0.2, v);
    const t = clock.elapsedTime;
    // the camera eases between shots, plus a breath of handheld drift
    camera.position
      .set(...pa)
      .lerp(new THREE.Vector3(...pb), k)
      .add(new THREE.Vector3(Math.sin(t * 0.4) * 0.03, Math.sin(t * 0.33) * 0.02, 0));
    camera.lookAt(new THREE.Vector3(...ta).lerp(new THREE.Vector3(...tb), k));
  });
  return null;
}

// -------------------------------- scene ------------------------------------

export function HaluneCanvas({ p }: { p: MotionValue<number> }) {
  const stone = useMemo(() => stoneGeometry(), []);
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [-1.3, 1.05, 6.4], fov: 32 }} gl={{ antialias: true }}>
      <color attach="background" args={["#2a2238"]} />
      <fog attach="fog" args={["#3a2a40", 14, 46]} />
      <Sky />

      <hemisphereLight args={["#ffd9b0", "#141022", 0.45]} />
      {/* low sun behind: warm rim on the glass and stone */}
      <directionalLight position={[3, 2.5, -8]} intensity={2.2} color="#ffb067" />
      {/* soft front key for the label */}
      <directionalLight position={[-2, 3, 5]} intensity={0.9} color="#fff1e0" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffb874" position={[2, 1.5, -6]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#fff2e2" position={[-4, 4, 4]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#8f7bd6" position={[0, 6, 0]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.5} color="#fff0dc" position={[0, 5, 2]} scale={[4, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffe2bf" position={[-1, 1.5, 6]} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffd2a0" position={[5, 1, 3]} scale={[3, 2, 1]} />
      </Environment>

      {/* wet obsidian stone */}
      <mesh geometry={stone}>
        <meshPhysicalMaterial color="#08070b" roughness={0.6} clearcoat={0.3} clearcoatRoughness={0.35} envMapIntensity={0.18} />
      </mesh>
      <Flask p={p} />

      {/* still water that mirrors the sky, sun and flask */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.2, 0]}>
        <planeGeometry args={[120, 120]} />
        <MeshReflectorMaterial
          resolution={1024}
          blur={[300, 80]}
          mixBlur={0.9}
          mixStrength={5}
          mirror={0.85}
          roughness={0.9}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0e0c18"
          metalness={0.6}
        />
      </mesh>

      {/* drifting motes in the warm air */}
      <Sparkles count={70} scale={[9, 3.5, 7]} position={[0, 1.6, 0]} size={2.2} speed={0.25} opacity={0.55} color="#ffd9a8" />

      <CameraRig p={p} />
    </Canvas>
  );
}
