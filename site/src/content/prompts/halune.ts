export default String.raw`# Build "Halune": a perfume launch page with one scroll-driven 3D scene

Build one page in an existing Next.js (App Router) + Tailwind CSS v4 + TypeScript project.
Install framer-motion, three, @react-three/fiber, @react-three/drei (and @types/three).
Load "Instrument Serif" via next/font/google as a font-display utility; body uses the project sans.
No images, models or HDRIs: the flask, stone, sky, water, label and mist are all built in code, and the
reflections come from drei Lightformers. The page is one tall pinned 3D scene whose camera the scroll moves
through five chapters, with copy that blurs in and out, a chapter rail, and a product panel at the end.

## Structure
- page.tsx ("use client"): nav, the tall section, chapters, rail, CTA, footer.
- HaluneScene.tsx ("use client"): the R3F canvas. Import it with
  dynamic(() => import("./HaluneScene").then(m => m.HaluneCanvas), { ssr: false }) so three.js only loads here.
- Scroll: const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 });
  Pass the MotionValue p into the canvas and read p.get() inside useFrame. Never put it in React state.
- <section ref className="relative h-[600vh]"> with a child "sticky top-0 h-screen overflow-hidden" that holds
  the canvas (absolute inset-0), a vignette, the chapter copy, the rail and the scroll hint.
- Vignette: radial-gradient(120% 80% at 50% 40%, transparent 55%, rgba(10,6,16,.55)), pointer-events-none.

## Palette
Page bg #120f1c. Text #fff6ea. Accent cream #ffe3bd. Body text #f6e7d2 at 80%.
Sky: top #0d1030, mid #4b3263, horizon #f2a35e. Sun #ffe2b0, halo #ffb46a. Canvas bg #2a2238, fog #3a2a40 (14 to 46).

## Shared helpers
smooth(a, b, v): clamp (v - a) / (b - a) to 0..1, then t*t*(3 - 2t).

## Scene (HaluneScene.tsx)
<Canvas dpr={[1, 1.75]} camera={{ position: [-1.3, 1.05, 6.4], fov: 32 }} gl={{ antialias: true }}>

### Flask dimensions (scene units, flask stands at y = 0)
W 1.0 (width), D 0.46 (depth), H 1.15 (straight body), B 0.07 (chamfer), TOP = H + 2B, COLLAR_H 0.07, CAP_H 0.36.

### facetedPrism(w, d, h, chamfer, corner)
A THREE.Shape rectangle centred on the origin whose four corners are quadraticCurveTo with radius "corner".
ExtrudeGeometry { depth: h, bevelEnabled: chamfer > 0, bevelThickness: chamfer, bevelSize: chamfer,
bevelSegments: 1, curveSegments: 1 }. curveSegments 1 turns each rounded corner into ONE flat facet. That,
plus the 1-segment bevel, is what makes it read as cut crystal. rotateX(-PI/2), translate so min.y = 0,
computeVertexNormals(). ExtrudeGeometry is non-indexed, so normals stay flat. Keep it that way: flat facets are
the look.

### Stone: wet obsidian
mergeVertices(new IcosahedronGeometry(1, 5)) (welded, so normals are smooth). For each vertex v:
n = sin(4.1x + 2.3z)*0.05 + sin(6.7z - 3.1y)*0.035 + sin(11x + 7y)*0.012; v *= 1 + n;
if v.y > 0.72 then v.y = 0.72 + (v.y - 0.72)*0.15 (a flat-ish top); then scale to (x*1.55, y*0.42, z*1.25).
computeVertexNormals, then translate so the top sits at y = 0.005.
Material: meshPhysicalMaterial color #08070b, roughness 0.6, clearcoat 0.3, clearcoatRoughness 0.35,
envMapIntensity 0.18. Keep the env low, or the stone turns into gold under the warm Lightformers.

### The flask (a group, ref root)
- Glass: facetedPrism(W, D, H, B, 0.17) with drei MeshTransmissionMaterial: backside, samples 6, resolution 512,
  thickness 0.45, roughness 0.03, ior 1.52, chromaticAberration 0.06, anisotropy 0.2, distortion 0.05,
  distortionScale 0.2, temporalDistortion 0, color #fff3e3.
- Juice: facetedPrism(W - 0.3, D - 0.24, H*0.74, 0, 0.1) at y = B + 0.12, meshPhysicalMaterial color #c06a1c,
  emissive #4a1d03 at 0.5, roughness 0.06, clearcoat 1. Keep it clearly smaller than the glass, so the thick
  walls show around it.
- Label: plane 0.62 x 0.73 at (0, B + H/2, D/2 + B + 0.003), meshStandardMaterial with the label texture,
  transparent, roughness 0.4, metalness 0.2, depthWrite false.
- Brass (one shared MeshStandardMaterial in useMemo): color #d9aa5a, metalness 0.85, roughness 0.38,
  flatShading true, envMapIntensity 1.8.
  Collar: cylinder(0.17, 0.18, COLLAR_H, 8) at y = TOP + COLLAR_H/2. Atomiser stem: cylinder(0.03, 0.03, 0.1, 12)
  at y = TOP + COLLAR_H + 0.05.
- Cap (a group, ref cap, at y = TOP + COLLAR_H): cylinder(0.2, 0.235, CAP_H, 8) centred at CAP_H/2, plus an
  octahedron(0.085) finial at CAP_H + 0.07.

### Label texture (canvas 512 x 600, CanvasTexture, SRGBColorSpace, anisotropy 8)
Colour rgba(255,246,232,.9). Double frame: strokeRect(14,14,484,572) at 3px, strokeRect(28,28,456,544) at 1.2px.
An eight-point mark at (256,132): 8 rays from r 8, alternating lengths 40 and 26, with a dot of r 5.
Centred, letter-spaced (ctx.letterSpacing) Georgia text:
"HALUNE" 76px spacing 14 at y 268; a 120px rule at y 300; "EAU DE PARFUM" 22px spacing 8 at y 352;
italic "N°7 — AMBER HOUR" 26px at y 404; "100 ML · 3.4 FL OZ" 18px spacing 6 at y 520.

### Per-frame flask animation (useFrame, v = p.get(), t = clock time)
- root.rotation.y = -0.4 + smooth(.36,.62,v)*0.55 - smooth(.78,.95,v)*0.35 + sin(t*0.3)*0.03
- lift = smooth(.2,.33,v) * (1 - smooth(.8,.92,v)). The cap lifts off in chapter 2 and settles back at the end.
  cap.position.y = TOP + COLLAR_H + lift*0.62; cap.rotation.y = lift*2.4; cap.rotation.z = lift*0.12.
- Mist: <points> with 700 particles, a soft radial-gradient sprite (canvas 64px: white, 35% at 0.4, 0 at the edge),
  size 0.26, sizeAttenuation, color #ffe8cc, transparent, AdditiveBlending, depthWrite false.
  spray = smooth(.4,.46,v) * (1 - smooth(.56,.63,v)); opacity = spray*0.32; visible only when spray > 0.01.
  Seed each particle once with a module-level seeded RNG (Park-Miller, s = s*16807 % 2147483647):
  { off, sx, sy, sz (each -0.5..0.5), sp 0.7..1.3 }. Every frame: age = (t*0.42*sp + off) % 1, d = age*1.6, and
  from the nozzle (0.04, TOP + COLLAR_H + 0.07, 0):
  x += d + sx*age*1.1; y += d*0.18 + sy*age*0.9 + age*age*0.35; z += d*0.35 + sz*age*1.1.
  Write into the ref's position attribute array and set needsUpdate. Don't mutate a useMemo'd array inside
  useFrame (React hooks lint rejects it).

### Sky
A sphere (r 60) with a ShaderMaterial, BackSide, depthWrite false. The vertex passes the normalized position as
vDir. The fragment mixes low to mid over smoothstep(-0.02, 0.12, vDir.y), then to top over smoothstep(0.12, 0.55),
and includes colorspace_fragment.
Sun: circle r 2.2 at (3, 1.3, -40), meshBasicMaterial #ffe2b0, toneMapped false, fog false.
Halo: a sprite at (3, 1.3, -39.5), scale 22, the soft-dot map, color #ffb46a, opacity 0.55, additive.

### Light
hemisphereLight("#ffd9b0", "#141022", 0.45); directionalLight at (3, 2.5, -8), 2.2, #ffb067 (the sun rim);
directionalLight at (-2, 3, 5), 0.9, #fff1e0 (the label key).
<Environment resolution={256} frames={1}> with rect Lightformers:
#ffb874 3 at (2,1.5,-6) scale (10,2); #fff2e2 1.4 at (-4,4,4) scale (6,3); #8f7bd6 0.8 at (0,6,0) scale (10,3);
#fff0dc 2.5 at (0,5,2) scale (4,4); #ffe2bf 1.6 at (-1,1.5,6) scale (5,2); #ffd2a0 1.2 at (5,1,3) scale (3,2).
Use rects only. Ring or circle formers show up as little "o" highlights on the facets.

### Water and air
Plane 120 x 120 at y = -0.2, rotated -PI/2, MeshReflectorMaterial: resolution 1024, blur [300, 80], mixBlur 0.9,
mixStrength 5, mirror 0.85, roughness 0.9, depthScale 1, minDepthThreshold 0.4, maxDepthThreshold 1.4,
color #0e0c18, metalness 0.6.
drei Sparkles: count 70, scale [9, 3.5, 7], position [0, 1.6, 0], size 2.2, speed 0.25, opacity 0.55, #ffd9a8.

### Camera rig (the heart of the effect)
SHOTS = [stop, position, target]:
  [0.04, [-1.3, 1.05, 6.4], [-1.45, 0.85, 0]]   // stone: wide, flask on the right (copy left)
  [0.26, [1.1, 1.75, 4.3],  [1.05, 1.45, 0]]    // cap: higher, flask on the left (copy right)
  [0.47, [0.75, 1.55, 4.7], [1.2, 1.4, 0]]      // mist: flask left, the cloud drifts right (copy right)
  [0.67, [0.85, 0.95, 2.85],[0.6, 0.75, 0]]     // glass: close on the label (copy right)
  [0.9,  [-0.9, 1.15, 5.2], [-1.2, 0.95, 0]]    // ritual: pull back, flask on the right (CTA left)
In useFrame: find segment i where v lies between SHOTS[i] and SHOTS[i+1] (clamp to the ends);
k = smooth(a + (b-a)*0.25, b - (b-a)*0.2, v), which holds near each stop and moves in between.
camera.position = lerp(pa, pb, k) + (sin(t*0.4)*0.03, sin(t*0.33)*0.02, 0), a breath of handheld drift.
camera.lookAt(lerp(ta, tb, k)). Create fresh Vector3s each frame instead of mutating memoized ones.
Rule: the flask always sits on the opposite side of the frame from that chapter's copy.

## Chapters (page.tsx)
CHAPTERS = [["The Stone",0,.17],["The Cap",.17,.37],["The Mist",.37,.57],["The Glass",.57,.78],["The Ritual",.78,1.01]]
<Chapter p range side>: absolute bottom-[10vh] w-[min(90vw,30rem)], left-[6vw] or right-[9vw].
stops = [a+.02, a+.07, b-.06, b-.01]. opacity 0,1,1,0; blur 14,0,0,10 px (as filter blur()); y 40,0,0,-30.
The first chapter starts fully visible (no in-transition), and the last never fades out.
pointerEvents "auto" only when opacity > 0.5.
Pieces: Eyebrow (11px uppercase tracking .35em, a 32px rule before it); Title (two lines: sans
clamp(2.1rem,4.2vw,3.6rem) medium leading 1.02 tracking -0.03em, then font-display italic 1.08em #ffe3bd, with a soft
text shadow); Body (15px leading-relaxed, 80%).
Copy:
1 left: "Eau de Parfum · N°7" / "Dusk keeps" / "its warmest hour." / "Amber resin, smoked vanilla and a thread of
  black tea, poured into faceted glass and left to rest on stone."
2 right: "The Cap" / "Lift the brass," / "and the evening opens." / "Hand-faceted brass, weighted to close with a
  soft click. Underneath, the first breath: bergamot and pink pepper."
3 right: "The Mist" / "One veil of mist," / "warm as late light." / "A fine atomiser spreads the heart in a single
  cloud: labdanum, orris butter and a little smoke."
4 right: "The Glass" / "Faceted by hand," / "lit from within." / "Every flask is cut from thick crystal, so the
  amber inside catches the light at every turn."
5 left (CTA): "Halune N°7 · Amber Hour" / "Wear the amber hour." / "At any hour." / "Eau de Parfum in a refillable
  faceted flask, capped in solid brass." Then size pills 50 ml €145 / 100 ml €195 (active: bg #fff6ea text
  #1a1222), the price in font-display italic 3xl that re-animates (key = size, fade up 6px), a glass "Add to bag"
  pill (border #ffe3bd/60, bg white/10, backdrop-blur) that increments the nav bag count, and an underlined
  "Discovery set · €24".

## Rail (md and up)
absolute right-[3vw], vertically centred. A 224px tall 1px line at white/20, with a #ffe3bd fill whose height is
useTransform(p, [0,1], ["0%","100%"]). Five dots evenly spaced: active = scale-150, #ffe3bd, glow
0 0 12px #ffcf8f; passed = #ffe3bd/70; ahead = white/40. The active label (10px uppercase tracking .3em) sits left
of its dot and slides in. Set the active index from useMotionValueEvent(p, "change").

## Nav (fixed, gradient from black/35)
Left: Fragrance (underlined), Notes, Ritual, 11px uppercase tracking .25em. Centre: the eight-point mark SVG
(8 lines rotated 45°, alternating lengths, a centre dot) over "HALUNE" in font-display tracking .55em.
Right: EN, and Bag with a round count badge that springs (scale 0.5 to 1, stiffness 500, damping 15) when it changes.

## Extras
- Scroll hint bottom-right: "Scroll" with a 32px track and a looping white bar; opacity useTransform(p,[0,.04],[1,0]).
- Footer: mark + "Halune Parfums · Bottled at dusk", 11px uppercase tracking .3em, white/45.

## Quality bar
- Every chapter must land at its scroll range: the camera shot, the copy and the rail agree.
- The flask never sits under the copy. Check each shot at 1440 x 900.
- Mobile: hide the rail, use full-width copy at the bottom, and add a dark gradient behind it.
- prefers-reduced-motion: drop the handheld drift and the idle rotation.
- Swap in my brand, notes, prices and copy if I provide them; keep every visual value above.
`;
