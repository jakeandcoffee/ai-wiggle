"use client";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// ---------------------------------------------------------------------------
// Real 3D chocolate for the Aurel demo (three.js via React Three Fiber).
// A bar is a grooved slab with bevelled "pillow" squares on top, each with a
// raised cacao-pod emboss. Physical materials + studio light reflections do
// the realism; no image assets, no network (lights are built in code).
// ---------------------------------------------------------------------------

export type ChocoFlavor = "dark" | "milk" | "caramel";

const TONES: Record<ChocoFlavor, { body: string; drizzle?: string }> = {
  dark: { body: "#41200f" },
  milk: { body: "#7e4524", drizzle: "#efe1c8" },
  caramel: { body: "#5e3016", drizzle: "#d27f2c" },
};

// Bar layout (scene units). x = across, z = rows, y = up. Slab top is y = 0.
const SW = 1; // square width
const SD = 1.12; // square depth
const G = 0.07; // groove between squares
const M = 0.1; // slab margin around squares
const T = 0.22; // slab thickness
const D0 = 0.04; // straight wall of a square
const BT = 0.2; // bevel height
const BS = 0.17; // bevel inset
const Y_TOP = D0 + BT;

const colX = (i: number, cols: number) => (i - (cols - 1) / 2) * (SW + G);
const rowZ = (j: number) => (j - 0.5) * (SD + G);
const barW = (cols: number) => cols * SW + (cols - 1) * G + 2 * M;
const barD = 2 * SD + G + 2 * M;

// ------------------------------- textures ----------------------------------

// Soft value noise, used as a roughness map (satin finish varies) and a bump map
// (fine cocoa grain). Generated once on the client.
function makeNoise(size = 256) {
  let raw = new Float32Array(size * size);
  for (let i = 0; i < raw.length; i++) raw[i] = Math.random();
  // three box-blur passes (5x5) turn white noise into soft, low-contrast mottling
  for (let pass = 0; pass < 3; pass++) {
    const out = new Float32Array(size * size);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        let s = 0;
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++) s += raw[((y + dy + size) % size) * size + ((x + dx + size) % size)];
        out[y * size + x] = s / 25;
      }
    raw = out;
  }
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // stretch the narrow blurred range back to ~0.35-0.65 so roughness varies gently
      const v = Math.round(Math.min(1, Math.max(0, 0.5 + (raw[y * size + x] - 0.5) * 2.2)) * 255);
      const k = (y * size + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = v;
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.needsUpdate = true;
  return tex;
}

function useChocolateMaterials(flavor: ChocoFlavor) {
  return useMemo(() => {
    const noise = makeNoise();
    const color = new THREE.Color(TONES[flavor].body);
    // tempered surface: satin gloss with a thin clear sheen
    const surface = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.34,
      roughnessMap: noise,
      clearcoat: 0.6,
      clearcoatRoughness: 0.28,
      bumpMap: noise,
      bumpScale: 0.04,
    });
    // slab walls and the snapped face: duller and grainier
    const side = new THREE.MeshPhysicalMaterial({
      color: color.clone().multiplyScalar(1.08),
      roughness: 0.72,
      bumpMap: noise,
      bumpScale: 0.5,
    });
    return { surface, side };
    // materials are created once; colors are animated in place
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// ------------------------------- geometry ----------------------------------

function roundedRect(w: number, d: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Extrude a 2D outline into a slab lying flat with its top at y = 0.
function flatExtrude(shape: THREE.Shape, depth: number, bevel: number, segs: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segs,
    curveSegments: 6,
  });
  g.rotateX(-Math.PI / 2);
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox!.max.y, 0);
  return toCreasedNormals(g, 0.5); // smooth across bevel steps, crisp at real edges
}

// The snap line runs down the middle groove with small random jags.
const JAGS = [0.0, 0.04, -0.03, 0.05, -0.04, 0.02, -0.05, 0.03, 0.0, -0.03, 0.04, -0.02, 0.0];

function slabGeometry(cols: number, broken?: "left" | "right") {
  const w = barW(cols), d = barD, b = 0.03;
  if (!broken) return flatExtrude(roundedRect(w - 2 * b, d - 2 * b, 0.06), T - 2 * b, b, 2);
  const s = new THREE.Shape();
  const outer = broken === "right" ? -(w / 2 - b) : w / 2 - b;
  const hd = d / 2 - b;
  s.moveTo(outer, -hd);
  JAGS.forEach((j, k) => s.lineTo(j, -hd + (2 * hd * k) / (JAGS.length - 1)));
  s.lineTo(outer, hd);
  s.closePath();
  return flatExtrude(s, T - 2 * b, b, 2);
}

function useBarGeometry() {
  return useMemo(() => {
    // pillow square: straight wall D0, rounded bevel BT tall / BS wide; bottom bevel sinks into the slab
    const square = new THREE.ExtrudeGeometry(roundedRect(SW - 2 * BS, SD - 2 * BS, 0.04), {
      depth: D0,
      bevelEnabled: true,
      bevelThickness: BT,
      bevelSize: BS,
      bevelSegments: 7,
      curveSegments: 10,
    });
    square.rotateX(-Math.PI / 2);
    const squareSmooth = toCreasedNormals(square, 0.6);
    // raised cacao pod: an elliptical ridge plus a centre seam
    const pod = new THREE.TorusGeometry(0.2, 0.016, 8, 48);
    pod.rotateX(Math.PI / 2);
    pod.scale(0.6, 1, 1.15);
    const seam = new THREE.CylinderGeometry(0.012, 0.012, 0.38, 6);
    seam.rotateX(Math.PI / 2);
    return { square: squareSmooth, pod, seam };
  }, []);
}

// --------------------------------- bar -------------------------------------

function Squares({ cols, only, mats }: { cols: number; only?: (x: number) => boolean; mats: ReturnType<typeof useChocolateMaterials> }) {
  const { square, pod, seam } = useBarGeometry();
  const cells: [number, number][] = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < 2; j++) if (!only || only(colX(i, cols))) cells.push([colX(i, cols), rowZ(j)]);
  return (
    <>
      {cells.map(([x, z]) => (
        <group key={x + ":" + z} position={[x, 0, z]}>
          <mesh geometry={square} material={mats.surface} castShadow receiveShadow />
          <group position={[0, Y_TOP + 0.004, 0]} rotation={[0, 0.5, 0]}>
            <mesh geometry={pod} material={mats.surface} />
            <mesh geometry={seam} material={mats.surface} />
          </group>
        </group>
      ))}
    </>
  );
}

function Slab({ cols, broken, mats }: { cols: number; broken?: "left" | "right"; mats: ReturnType<typeof useChocolateMaterials> }) {
  const geo = useMemo(() => slabGeometry(cols, broken), [cols, broken]);
  // ExtrudeGeometry groups: 0 = top/bottom caps, 1 = walls (incl. the snapped face)
  return <mesh geometry={geo} material={[mats.surface, mats.side]} castShadow receiveShadow />;
}

// ------------------------------- lighting ----------------------------------

function Studio() {
  return (
    <>
      <hemisphereLight args={["#ffe8d0", "#1a0d06", 0.5]} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} color="#ffe9d2" />
      {/* Lightformers aim at the origin (their default target), so only position matters */}
      <Environment resolution={256} frames={1}>
        {/* wide softbox behind and above: the camera sees it mirrored in the flat tops,
            which gives the satin sheen of tempered chocolate */}
        <Lightformer form="rect" intensity={1.3} color="#ffeedd" position={[0, 3.5, -6]} scale={[14, 4, 1]} />
        {/* overhead strip: crisp highlight along the top bevels */}
        <Lightformer form="rect" intensity={2.4} color="#fff3e4" position={[0, 7, 1]} scale={[10, 2, 1]} />
        {/* warm side strips: rim light on the slab edges */}
        <Lightformer form="rect" intensity={2} color="#ffcf96" position={[-6, 1.5, 1]} scale={[5, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#f2d59b" position={[6, 1, -1]} scale={[5, 1.2, 1]} />
        {/* front fill */}
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[0, 2.5, 7]} scale={[6, 2, 1]} />
      </Environment>
    </>
  );
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// --------------------------------- snap ------------------------------------

type Crumb = { pos: THREE.Vector3; dir: THREE.Vector3; spin: THREE.Euler; scale: THREE.Vector3 };

function makeCrumbs(n: number): Crumb[] {
  // deterministic pseudo-random so every visit looks the same
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => ({
    pos: new THREE.Vector3((r() - 0.5) * 0.12, 0.02 + r() * 0.12, (r() - 0.5) * barD * 0.9),
    dir: new THREE.Vector3((r() - 0.5) * 5, 0.6 + r() * 2.4, (r() - 0.5) * 3),
    spin: new THREE.Euler(r() * 9, r() * 9, r() * 9),
    scale: new THREE.Vector3(0.04 + r() * 0.07, 0.03 + r() * 0.05, 0.04 + r() * 0.06),
  }));
}

function SnapBar({ p }: { p: MotionValue<number> }) {
  const mats = useChocolateMaterials("dark");
  const root = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const crumbRefs = useRef<(THREE.Mesh | null)[]>([]);
  const crumbs = useMemo(() => makeCrumbs(22), []);
  const crumbGeo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);

  useFrame(({ clock }) => {
    const v = p.get();
    const s = smooth(0.02, 0.38, v); // the snap
    const t = clock.elapsedTime;
    if (root.current) {
      root.current.rotation.y = -0.42 + v * 0.5 + Math.sin(t * 0.5) * 0.03;
      root.current.position.y = Math.sin(t * 0.8) * 0.04 + s * 0.15;
    }
    // halves bend down around the break line, then pull apart and twist
    if (left.current) {
      left.current.rotation.set(0, s * 0.22, s * 0.32);
      left.current.position.set(-s * 0.55, s * 0.1, s * 0.12);
    }
    if (right.current) {
      right.current.rotation.set(0, -s * 0.18, -s * 0.28);
      right.current.position.set(s * 0.55, s * 0.08, -s * 0.1);
    }
    const fly = smooth(0.03, 0.5, v);
    const vis = Math.min(1, fly * 12) * (1 - smooth(0.78, 0.95, v));
    crumbs.forEach((c, i) => {
      const m = crumbRefs.current[i];
      if (!m) return;
      m.position.set(c.pos.x + c.dir.x * fly, c.pos.y + c.dir.y * fly - fly * fly * 1.2, c.pos.z + c.dir.z * fly);
      m.rotation.set(c.spin.x * fly, c.spin.y * fly, c.spin.z * fly);
      m.scale.copy(c.scale).multiplyScalar(vis);
    });
  });

  return (
    <group ref={root} rotation={[0, -0.42, 0]}>
      <group ref={left}>
        <Slab cols={4} broken="right" mats={mats} />
        <Squares cols={4} only={(x) => x < 0} mats={mats} />
      </group>
      <group ref={right}>
        <Slab cols={4} broken="left" mats={mats} />
        <Squares cols={4} only={(x) => x > 0} mats={mats} />
      </group>
      {crumbs.map((_, i) => (
        <mesh key={i} ref={(m) => { crumbRefs.current[i] = m; }} geometry={crumbGeo} material={mats.side} />
      ))}
    </group>
  );
}

export function SnapCanvas({ p }: { p: MotionValue<number> }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 4.3, 6.3], fov: 34 }} gl={{ antialias: true, alpha: true }}>
      <Studio />
      <SnapBar p={p} />
      <ContactShadows position={[0, -0.75, 0]} opacity={0.55} scale={9} blur={2.6} far={2.5} color="#000000" />
    </Canvas>
  );
}

// -------------------------------- flavor -----------------------------------

// Height of the bar's top surface at (x, z): follows the bevels and dips into grooves,
// so drizzle and toppings sit on the chocolate instead of floating.
function heightAt(x: number, z: number, cols: number) {
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < 2; j++) {
      const dx = SW / 2 - Math.abs(x - colX(i, cols));
      const dz = SD / 2 - Math.abs(z - rowZ(j));
      if (dx > 0 && dz > 0) {
        const e = Math.min(dx, dz);
        return e >= BS ? Y_TOP : D0 + BT * Math.sin((e / BS) * (Math.PI / 2));
      }
    }
  }
  return 0;
}

// Liquid drizzle doesn't follow sharp edges: average the surface over a small disc
// so it sags softly into grooves instead of stepping.
function drapeAt(x: number, z: number, cols: number) {
  const r = 0.09;
  let s = heightAt(x, z, cols);
  for (let a = 0; a < 6; a++) s += heightAt(x + r * Math.cos(a), z + r * Math.sin(a), cols);
  return s / 7;
}

const DRIZZLES = [
  { x0: -2.05, x1: 2.05, z: -0.15, amp: 0.62, waves: 3.2, r: 0.038 },
  { x0: -1.95, x1: 1.95, z: 0.32, amp: 0.42, waves: 2.3, r: 0.03 },
];
const FLAT = 0.55; // drizzle cross-section is squashed: it settles, it isn't a pipe
const NUTS: [number, number, number][] = [[-1.5, -0.55, 0.4], [-0.8, 0.45, 2.1], [-0.15, -0.2, 1.2], [0.55, 0.62, 0.2], [1.2, -0.5, 2.6], [1.65, 0.3, 1.7], [-1.15, 0.05, 2.9]];
const SALT: [number, number][] = [[-1.7, 0.2], [-1.2, -0.6], [-0.6, 0.6], [-0.3, -0.3], [0.2, 0.4], [0.7, -0.65], [1.1, 0.15], [1.6, -0.25], [1.8, 0.65], [-0.9, -0.05], [0.45, 0.05]];

function Toppings({ flavor }: { flavor: ChocoFlavor }) {
  const cols = 4;
  const drizzleMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: TONES[flavor].drizzle ?? "#ffffff",
        roughness: flavor === "caramel" ? 0.12 : 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      }),
    [flavor],
  );
  const tubes = useMemo(
    () =>
      DRIZZLES.map((d) => {
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 120; k++) {
          const t = k / 120;
          const x = d.x0 + (d.x1 - d.x0) * t;
          const z = d.z + d.amp * Math.sin(t * Math.PI * 2 * d.waves) * (0.85 + 0.15 * Math.sin(t * 11));
          // divided by FLAT because the mesh is scaled by FLAT on y afterwards
          pts.push(new THREE.Vector3(x, (drapeAt(x, z, cols) + d.r * FLAT * 0.6) / FLAT, z));
        }
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 500, d.r, 12, false);
      }),
    [],
  );
  const nut = useMemo(() => {
    const shell = new THREE.SphereGeometry(0.11, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const cut = new THREE.CircleGeometry(0.11, 24);
    cut.rotateX(-Math.PI / 2);
    return {
      shell,
      cut,
      whole: new THREE.SphereGeometry(0.1, 24, 18),
      shellMat: new THREE.MeshPhysicalMaterial({ color: "#b07038", roughness: 0.6, clearcoat: 0.2 }),
      cutMat: new THREE.MeshStandardMaterial({ color: "#e6c995", roughness: 0.8 }),
    };
  }, []);
  const salt = useMemo(
    () => ({
      geo: new THREE.TetrahedronGeometry(0.045, 0),
      mat: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.15, transmission: 0.35, thickness: 0.05 }),
    }),
    [],
  );

  if (flavor === "dark") return null;
  return (
    <group>
      {tubes.map((g, i) => (
        <mesh key={i} geometry={g} material={drizzleMat} scale={[1, FLAT, 1]} castShadow />
      ))}
      {flavor === "milk" &&
        NUTS.map(([x, z, rot], i) =>
          i % 2 ? (
            // whole hazelnut, half sunk into the chocolate
            <mesh key={i} geometry={nut.whole} material={nut.shellMat} position={[x, heightAt(x, z, cols) + 0.02, z]} rotation={[0.3, rot, 0.2]} scale={[1, 1.15, 0.95]} castShadow />
          ) : (
            // halved hazelnut tipped on its side so both the shell and the pale cut face show
            <group key={i} position={[x, heightAt(x, z, cols) + 0.05, z]} rotation={[Math.PI - 1.05, rot, 0.2]} scale={[1, 0.9, 1.1]}>
              <mesh geometry={nut.shell} material={nut.shellMat} castShadow />
              <mesh geometry={nut.cut} material={nut.cutMat} rotation={[Math.PI, 0, 0]} />
            </group>
          ),
        )}
      {flavor === "caramel" &&
        SALT.map(([x, z], i) => (
          <mesh key={i} geometry={salt.geo} material={salt.mat} position={[x, heightAt(x, z, cols) + 0.02, z]} rotation={[i, i * 1.7, i * 0.6]} scale={[1, 0.45, 1]} />
        ))}
    </group>
  );
}

function FlavorBar({ flavor }: { flavor: ChocoFlavor }) {
  const mats = useChocolateMaterials(flavor);
  const root = useRef<THREE.Group>(null);
  const spinFrom = useRef<number | null>(null);
  const last = useRef(flavor);
  const [shown, setShown] = useState(flavor);
  const target = useMemo(() => new THREE.Color(), []);

  // swap toppings halfway through the spin
  useEffect(() => {
    const id = setTimeout(() => setShown(flavor), 380);
    return () => clearTimeout(id);
  }, [flavor]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (last.current !== flavor) {
      last.current = flavor;
      spinFrom.current = t;
    }
    let spin = 0;
    if (spinFrom.current !== null) {
      const k = Math.min(1, (t - spinFrom.current) / 0.9);
      spin = (1 - Math.pow(1 - k, 3)) * Math.PI * 2;
      if (k >= 1) spinFrom.current = null;
    }
    if (root.current) {
      root.current.rotation.y = -0.38 + Math.sin(t * 0.4) * 0.08 + spin;
      root.current.position.y = Math.sin(t * 0.7) * 0.04;
    }
    target.set(TONES[flavor].body);
    mats.surface.color.lerp(target, 0.08);
    mats.side.color.lerp(target.multiplyScalar(1.08), 0.08);
  });

  return (
    <group ref={root}>
      <Slab cols={4} mats={mats} />
      <Squares cols={4} mats={mats} />
      <Toppings flavor={shown} />
    </group>
  );
}

export function FlavorCanvas({ flavor }: { flavor: ChocoFlavor }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 3.7, 5.7], fov: 34 }} gl={{ antialias: true, alpha: true }}>
      <Studio />
      <FlavorBar flavor={flavor} />
      <ContactShadows position={[0, -0.6, 0]} opacity={0.55} scale={9} blur={2.4} far={2} color="#000000" />
    </Canvas>
  );
}
