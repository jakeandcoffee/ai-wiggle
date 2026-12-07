export default String.raw`# Build "Aurel": a luxury chocolatier site with a scroll-driven snap

Build one page in an existing Next.js (App Router) + Tailwind CSS v4 + TypeScript project.
Install framer-motion, three, @react-three/fiber, @react-three/drei (and @types/three). app/page.tsx is a client component.
Load "Instrument Serif" via next/font/google as a font-display utility; body uses the project sans.
No images: the chocolate bar is real 3D geometry built in code (React Three Fiber); the pour, mold, gift box
and pralines are CSS. No network assets either: studio lighting is built from drei Lightformers.

## Palette and type
const C = { espresso: "#0f0907", cocoa: "#24160f", gold: "#d6aa5c", goldSoft: "#f2d59b", cream: "#f4ede2", ink: "#1b120d" };
Headlines: font-display, UPPERCASE, tracking 0.1-0.14em, cream. Small labels: uppercase, tracking 0.18-0.3em.
Glass pills: rounded-xl, border white/25, bg white/10, backdrop-blur-md, shadow 0 8px 30px rgba(0,0,0,.4).
Entrance easing: [0.22, 1, 0.36, 1].

## Flavors
const flavors = {
  dark:    { label: "Dark 70%",       body: "#41200f",                     bg: "#140d09", note: "Single-origin Ecuador. Red cherry, roasted cacao, a long dry finish." },
  milk:    { label: "Milk Hazelnut",  body: "#7e4524", drizzle: "#efe1c8", bg: "#24170f", note: "Piedmont hazelnuts folded into 45% milk chocolate. Soft, toasty, generous." },
  caramel: { label: "Salted Caramel", body: "#5e3016", drizzle: "#d27f2c", bg: "#33200f", note: "Dark milk with burnt-sugar caramel and Maldon salt flakes on top." },
};

## The chocolate bar: REAL 3D (Chocolate3D.tsx, "use client")
Flat CSS can't look like real chocolate. What sells it: rounded bevelled squares with SMOOTH normals, a satin
physical material with a clear coat, soft studio reflections, a thick slab, and a soft contact shadow.

### Dimensions (scene units; x across, z rows, y up; slab top at y = 0)
SW 1 (square width), SD 1.12 (square depth), G 0.07 (groove), M 0.1 (slab margin), T 0.22 (slab thickness),
D0 0.04 (square straight wall), BT 0.2 (bevel height), BS 0.17 (bevel inset), Y_TOP = D0 + BT.
colX(i, cols) = (i - (cols - 1) / 2) * (SW + G); rowZ(j) = (j - 0.5) * (SD + G); 2 rows.
barW = cols*SW + (cols-1)*G + 2*M; barD = 2*SD + G + 2*M.

### Geometry
~~~ts
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
// roundedRect(w, d, r): a THREE.Shape centred on 0 with quadratic corners.
// Square: extrude a rounded rect (SW-2*BS by SD-2*BS, r .04) with depth D0 and a bevel
//   { bevelThickness: BT, bevelSize: BS, bevelSegments: 7, curveSegments: 10 }, then rotateX(-PI/2).
//   The bottom bevel sinks into the slab; the top bevel is the pillow.
//   CRUCIAL: square = toCreasedNormals(square, 0.6). ExtrudeGeometry is non-indexed, so plain normals are flat
//   and the bevel looks stepped; creased normals make it a smooth glossy curve.
// Slab: extrude the outline with depth T-0.06 and a 0.03 bevel (2 segments), rotateX(-PI/2), translate so the
//   bounding-box max y is 0, then toCreasedNormals(g, 0.5).
// Emboss on each square at y = Y_TOP + .004, rotated .5 rad: a raised cacao pod = TorusGeometry(.2, .016, 8, 48)
//   rotateX(PI/2) scaled (.6, 1, 1.15), plus a seam CylinderGeometry(.012, .012, .38, 6) rotateX(PI/2).
~~~
Snapped halves: the slab outline for each half is a polygon whose inner edge follows a shared jagged line down the
middle groove, so the halves interlock at rest:
~~~ts
const JAGS = [0, .04, -.03, .05, -.04, .02, -.05, .03, 0, -.03, .04, -.02, 0]; // x offsets along z
// left half: moveTo(-(w/2-b), -hd); JAGS.forEach((j, k) => lineTo(j, -hd + 2*hd*k/(JAGS.length-1))); lineTo(-(w/2-b), hd)
// right half: same but starting from +(w/2-b). (hd = barD/2 - b, b = .03)
~~~
Each half group holds its slab plus the squares on its side (x < 0 or x > 0). Both groups sit at the origin so
they pivot around the break line.

### Materials (create once with useMemo; animate color in place)
- A 256px soft value-noise DataTexture: white noise, three 5x5 box-blur passes, contrast stretched to ~.35-.65,
  RepeatWrapping. Generated in code.
- surface = MeshPhysicalMaterial({ color: body, roughness .34, roughnessMap noise, clearcoat .6,
  clearcoatRoughness .28, bumpMap noise, bumpScale .04 }) - tops and squares.
- side = MeshPhysicalMaterial({ color: body * 1.08, roughness .72, bumpMap noise, bumpScale .5 }) - slab walls and
  the snapped face. Slab mesh: material={[surface, side]} (ExtrudeGeometry group 0 = caps, 1 = walls).

### Studio light (inside every Canvas)
hemisphereLight("#ffe8d0", "#1a0d06", .5); directionalLight at [3, 6, 4], 1.6, "#ffe9d2";
<Environment resolution={256} frames={1}> with Lightformers (they aim at the origin):
- rect 1.3 "#ffeedd" at [0, 3.5, -6], scale [14, 4]: mirrored in the flat tops = the satin sheen
- rect 2.4 "#fff3e4" at [0, 7, 1], scale [10, 2]: crisp highlight along the top bevels
- rect 2 "#ffcf96" at [-6, 1.5, 1] and rect 1.5 "#f2d59b" at [6, 1, -1], scale [5, 1.2]: warm rims
- rect .8 white at [0, 2.5, 7], scale [6, 2]: front fill (use rects, a ring shows up as "o" catchlights)
Canvas: dpr [1, 1.75], gl { antialias: true, alpha: true } so the CSS background shows through.
ContactShadows under the bar (opacity .55, blur ~2.5, scale 9, far 2-2.5).

### Toppings (flavor scene only)
- heightAt(x, z): the top surface height (Y_TOP on a square's flat, D0 + BT*sin(e/BS * PI/2) on its bevel where e is
  the distance to the square's edge, 0 in grooves). drapeAt = average of heightAt at the point and 6 points on a
  .09 circle, so liquid sags softly into grooves.
- Drizzle: two TubeGeometry lines along CatmullRomCurve3 of 121 points:
  x from -2.05 to 2.05, z = -.15 + .62*sin(t*2PI*3.2)*(.85+.15*sin(11t)), radius .038; and
  x -1.95..1.95, z = .32 + .42*sin(t*2PI*2.3)*(...), radius .03. y = (drapeAt + r*.33) / .55, then scale the mesh
  y by .55 so the cross-section is flattened (settled liquid, not a pipe).
  Material: drizzle color, clearcoat 1, clearcoatRoughness .1, roughness .3 (milk) / .12 (caramel).
- Milk: 7 hazelnuts (#b07038, roughness .6). Alternate whole nuts (sphere r .1 scaled [1, 1.15, .95], half sunk)
  and halves (hemisphere + a pale #e6c995 CircleGeometry cut face, group rotated x = PI - 1.05 so shell and
  cut both show).
- Caramel: 11 salt flakes: TetrahedronGeometry(.045) scaled y .45, white, roughness .15, transmission .35.

## Page structure
1. Fixed nav  2. Snap scene  3. Pour scene  4. Flavor picker  5. Build-your-box  6. Story band  7. Footer.
Hold cart count in page state; the box builder increments it.

### 1. Nav (fixed, z-50)
A cream (C.cream) rounded bar, max-w-6xl, mt-3, shadow: "AUREL" (font-display, tracking 0.12em) left;
Bars, Pralines, Gifts, Story centered (sm+); search icon and a cart icon with a gold count badge on the right.
The badge pops (spring scale 0.4 -> 1) every time the count changes (key it by the count).
Under it: a 1px line in gold at 35% with a glowing 8px dot whose left = page scrollYProgress * 100%.

### 2. The Snap (signature effect, 320vh with a sticky 100vh stage)
Background: radial-gradient(60% 50% at 50% 55%, #3a2416, espresso 70%). Floating gold dust: 12 tiny dots
looping y [0,-24,0] and opacity [.15,.7,.15] over 6-12s.

~~~tsx
const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
const ringScale = useTransform(p, [0, 0.35], [0.75, 1.08]);
const ringOpacity = useTransform(p, [0, 0.3, 0.9, 1], [0.35, 1, 1, 0.3]);
~~~

- The 3D canvas fills the stage (absolute inset-0) behind the labels. Pass the MotionValue p into it and read
  p.get() inside useFrame (no React re-renders while scrolling). Camera [0, 4.3, 6.3], fov 34.
- In useFrame, with smooth(a, b, v) = smoothstep and s = smooth(.02, .38, v):
  root group rotation.y = -.42 + v*.5 + sin(t*.5)*.03, position.y = sin(t*.8)*.04 + s*.15 (gentle float);
  left half: rotation (0, s*.22, s*.32), position (-s*.55, s*.1, s*.12);
  right half: rotation (0, -s*.18, -s*.28), position (s*.55, s*.08, -s*.1).
  Both halves bend down around the break line, then pull apart and twist, like a real snap.
- 22 crumbs: DodecahedronGeometry(1, 0) with the side material, each with a seeded random start on the break line,
  direction, spin and non-uniform scale (.03-.11). fly = smooth(.03, .5, v); position = start + dir*fly with a
  little gravity (- fly*fly*1.2 on y); scale fades in fast and out over v .78-.95.
- Ring (DOM, behind the canvas): w-[min(64vw,460px)] aspect-square rounded-full, 2px border #f2d59b,
  boxShadow "0 0 40px 6px #d6aa5c, inset 0 0 40px 4px #d6aa5c".
- Glass pill "THE SNAP." (font-display, 2xl -> 4xl) top-right, opacity [0.12,0.24,0.45,0.55] -> [0,1,1,0].
- Four glass labels pop in (opacity + scale 0.7 -> 1 over 0.08 of progress) at 0.5 / 0.58 / 0.66 / 0.74:
  "70% Cacao" (big serif number), "Single origin", "Stone-ground", "Hand-tempered", placed around the bar.
- "Scroll to snap" hint at the bottom fades out over the first 6% of progress.

### 3. From bean to bar (260vh, sticky stage)
- Title "FROM BEAN TO BAR." fades and rises in over p [0.05, 0.18].
- Molten stream: an 18px-wide div from the top of the screen to ~64% height, origin-top,
  scaleY = p [0.02, 0.3] -> [0, 1], fading out over [0.78, 0.92].
  Inside it, a rounded-bottom div that wobbles (scaleX [1, .86, 1.06, .94, 1], 1.6s loop) filled with a glossy cylinder
  gradient: linear-gradient(90deg, #120804, #3b1f12 22%, #6b3d26 38%, #c9906c 46%, #8a5236 52%, #4a2716 72%, #120804),
  boxShadow 0 0 18px rgba(120,70,40,.35). A 3px pale highlight (#ffe3cc at 45%, blur 1px, left 38%, 1/4 height)
  slides down it forever (y -30% -> 130%, 1.1s linear) so the chocolate looks like it is flowing.
- Glass mold at 58% from the top, transform perspective(900px) rotateX(58deg): a 4x2 grid of cavities
  (border white/20, inset shadow), outer border white/30, bg white/[0.05].
  Behind the cavities a liquid chocolate pool (overflow-hidden, rounded-lg) scales from 0.08 to 1 over p [0.22, 0.85].
  Layers: radial-gradient(120% 95% at 50% 40%, #86533a, #5a321f 35%, #32190d 70%, #180b05); a slowly rotating swirl
  (inset -60%, blur 6px, rotate 360 over 14s linear) of conic-gradient bands alternating rgba(255,214,180,.12-.16)
  and rgba(0,0,0,.25-.3); a soft window reflection (top 10% left 14%, 38% x 22%, #ffe6d2 at 20%, blur-md) and a
  small sharp specular streak inside it (#fff3ea at 35%).
  Three looping ripple rings at the impact point (scale 0.3 -> 2.6, opacity 0.8 -> 0, 1.8s, staggered 0.6s).
- Caption: "Beans roasted in-house, stone-ground for 72 hours, then tempered and poured by hand."

### 4. Choose your flavor
Section background animates to the flavor's bg over 0.8s. Title "CHOOSE YOUR FLAVOR.", then three pills.
Active pill: border #f2d59b, bg #f2d59b at 20%, glow 0 0 20px rgba(214,170,92,.45).
The bar is ONE 3D canvas (h-[min(56vh,460px)], max-w-4xl, camera [0, 3.7, 5.7], fov 34) with a whole 4x2 bar;
don't remount it per flavor. On a flavor change: spin the bar a full turn (ease-out cubic over .9s, added to a
gentle idle sway of rotation.y = -.38 + sin(t*.4)*.08), lerp the material colors toward the new body color
(factor .08 per frame), and swap the toppings 380ms in (mid-spin) via a timeout.
The flavor note crossfades underneath.

### 5. Build your box (interactive)
Background radial-gradient(70% 60% at 50% 45%, #7a4a26, #3b2213 60%, #1c100a). Title "BUILD YOUR BOX."
and "Pick six. We hand-pack them the morning they ship."
Three columns:
- Closed gift box (lg+ only): 230x150, black gradient, rotated -4deg, a vertical gold ribbon at 22%,
  and a centered gold-bordered "AUREL" label.
- Open box: gold gradient frame (#e9c98f -> #b98a46) with inset 6px black edge, a 3x2 grid of 72px dark slots.
  Picked pralines drop in with a spring (from y -80, scale 0.4). Clicking a filled slot removes it.
  Under it: "{n} / 6 PIECES · $32".
- Glass praline column (rounded-2xl, white/10 + blur) with ‹ › arrows paging between two sets of four:
  Set 1: Dark truffle (round, gold dot), Hazelnut praliné (dome), Raspberry rose (pink dome, white swirl), Salted caramel (square).
  Set 2: Pistachio, Espresso (square, gold flecks), Coconut, Blood orange.
  Each praline is a span with radial-gradient fills plus boxShadow
  "inset -3px -4px 8px rgba(0,0,0,.45), inset 2px 2px 4px rgba(255,255,255,.25), 0 6px 12px rgba(0,0,0,.45)",
  and a glossy shell on top (an inner span with the same radius): radial-gradient(circle at 30% 24%,
  rgba(255,255,255,.55) 0 5%, rgba(255,255,255,.14) 12%, transparent 30%) plus a faint lower reflection
  linear-gradient(160deg, transparent 55%, rgba(255,255,255,.08) 70%, transparent 80%).
  Hover: scale 1.12, rotate -4; show the name in a small tooltip.
Main button: "BUILD YOUR BOX" (outlined gold) until all six are chosen, then solid gold "ADD TO BAG · $32"
with a pulsing glow. On click: show "PACKING…", slide a black lid with the gold AUREL label down over the
open box (y -120% -> 0, 0.6s), then after 1.4s increment the cart badge and empty the box.

### 6. Story band (cream background, ink text)
"Made slowly, / <em>in small batches.</em>" (em in #a7743a) beside three stats: 72h stone-ground · 3 single origins · 0 shortcuts.

### 7. Footer
Espresso background, centered tiny uppercase "Aurel Chocolatier · Hand-made in small batches".

## Quality bar
- Animate only transform and opacity in scroll scenes; smooth scroll progress with useSpring.
- Check 375px and 1440px. On mobile, hide the closed gift box and let the box builder stack vertically.
- Respect prefers-reduced-motion (skip dust loops and ripples).
- Swap in my brand, flavors, prices and copy if I provide them; keep every visual value above.
`;
