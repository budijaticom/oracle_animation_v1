/**
 * Builds the animeStudio assets for "Why ghosts are different in every country":
 *   src/toon/maud.toon.json        — kit painted-style storyteller (Maud)
 *   src/toon/ghosts.scene.json     — 9:16 night scene (sky, hills, moon, actor, camera)
 *
 * Run: npx tsx scripts/toon/build-ghosts.mts
 */
import {writeFileSync, mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {cartoonCharacter, cartoonInfo, type CartoonLook} from '@anime-studio/kit';
import {validateScene, type SceneDoc} from '@anime-studio/core';

const OUT = resolve('src/toon');
mkdirSync(OUT, {recursive: true});

/* ------------------------------- characters ------------------------------ */

// Maud — the storyteller. Painted style, elder build, oatmeal shawl, slate
// skirt. Hair deliberately 'bun' on an elder: it reads as a silhouette detail
// at phone size because the shawl gives her shoulders/head a clear shape.
const maudLook: CartoonLook = {
  name: 'Maud',
  build: 'elder',
  female: true,
  skin: '#d6a47c',
  hair: 'bun',
  hairColor: '#b9b3a4',
  top: 'cardigan',
  topColor: '#d3c3a0',
  bottom: 'longSkirt',
  bottomColor: '#2c3448',
  shoes: 'dress',
  shoeColor: '#12141b',
  wrinkles: true,
  sweater: '#8a7a5c',
  accent: '#e3a23a',
};

const maud = cartoonCharacter(maudLook, {style: 'painted'});
writeFileSync(resolve(OUT, 'maud.toon.json'), JSON.stringify(maud, null, 2));
const minfo = cartoonInfo(maud, maudLook);
console.log(`maud: ${minfo.height.toFixed(0)}px tall, hand at ${JSON.stringify(minfo.hand)}`);

/* ---------------------------------- set ---------------------------------- */

const W = 1080;
const H = 1920;
const FLOOR = 1490;

// Deterministic woodcut stars: little 4-point diamonds, two sizes.
const stars: string[] = [];
for (let i = 0; i < 46; i++) {
  const x = 30 + ((i * 197) % 1020);
  const y = 40 + ((i * 131) % 960);
  // keep the combined type band + country label area calmer (fewer stars)
  if (y < 520 && x < 820 && i % 2 === 0) continue;
  const r = i % 5 === 0 ? 7 : 4;
  stars.push(
    `<path d='M${x} ${y - r} L${x + r * 0.38} ${y - r * 0.38} L${x + r} ${y} L${x + r * 0.38} ${y + r * 0.38} L${x} ${y + r} L${x - r * 0.38} ${y + r * 0.38} L${x - r} ${y} L${x - r * 0.38} ${y - r * 0.38} Z' fill='#efe5cd' opacity='${i % 3 === 0 ? 0.75 : 0.4}'/>`,
  );
}

// Moon: the single amber accent of the whole piece. A woodcut disc with three
// crater arcs, sitting right-of-centre at y=760 — the shadow-puppet screen for
// every ghost cut-out composited above the scene in React.
const moon = `
<g>
  <circle cx='790' cy='760' r='176' fill='#e3a23a'/>
  <circle cx='790' cy='760' r='176' fill='none' stroke='#161a26' stroke-width='7'/>
  <path d='M700 690 a58 58 0 0 1 86 -18' fill='none' stroke='#c4822b' stroke-width='9' stroke-linecap='round'/>
  <path d='M860 820 a46 46 0 0 1 -64 30' fill='none' stroke='#c4822b' stroke-width='9' stroke-linecap='round'/>
  <circle cx='745' cy='830' r='17' fill='none' stroke='#c4822b' stroke-width='8'/>
</g>`;

// Blocky woodcut clouds, flat ink strips across the moon's lower-left.
const clouds = `
<g fill='#232838' opacity='0.9'>
  <rect x='560' y='842' width='250' height='26' rx='13'/>
  <rect x='620' y='878' width='200' height='22' rx='11'/>
  <rect x='60' y='690' width='240' height='24' rx='12'/>
  <rect x='110' y='726' width='160' height='20' rx='10'/>
</g>`;

// Far hills and a pine line.
const hills = `
<g>
  <path d='M0 1300 C140 1230 260 1250 380 1290 C520 1336 640 1280 760 1250 C880 1220 980 1250 1080 1276 L1080 1480 L0 1480 Z' fill='#11141d'/>
  <path d='M0 1388 C180 1344 360 1372 540 1392 C720 1412 900 1380 1080 1356 L1080 1480 L0 1480 Z' fill='#0c0e15'/>
  ${[90, 150, 960, 1020].map((x, i) => {
    const h = i < 2 ? 120 : 98;
    const base = i < 2 ? 1396 : 1372;
    return `<path d='M${x} ${base - h} L${x + 30} ${base} L${x - 30} ${base} Z' fill='#0c0e15'/><rect x='${x - 5}' y='${base - 8}' width='10' height='20' fill='#0c0e15'/>`;
  }).join('')}
</g>`;

// Low stone wall + a crooked fence post on the left — the porch edge Maud
// stands behind. Kept to x < 520 so the moon screen stays clean.
const foreground = `
<g>
  <rect x='0' y='${FLOOR}' width='${W}' height='${H - FLOOR}' fill='#0b0d13'/>
  <rect x='0' y='${FLOOR - 5}' width='${W}' height='6' fill='#efe5cd' opacity='0.28'/>
  <g fill='none' stroke='#efe5cd' stroke-width='7' stroke-linecap='round' opacity='0.85'>
    <path d='M 0 1410 C 160 1396 330 1398 470 1414'/>
    <path d='M 20 1410 L 24 1276'/>
    <path d='M 150 1404 L 146 1300'/>
    <path d='M 300 1406 L 308 1318'/>
  </g>
  <ellipse cx='280' cy='${FLOOR + 4}' rx='300' ry='26' fill='#000000' opacity='0.45'/>
</g>`;

// Paper grain over the floor band (the captions sit here, below the ground).
const grain: string[] = [];
for (let y = FLOOR + 22; y < H - 20; y += 24) {
  for (let x = 18 + ((y / 24) % 2) * 12; x < W - 16; x += 24) {
    grain.push(`<circle cx='${x}' cy='${y}' r='1.6'/>`);
  }
}
const floorGrain = `<g fill='#efe5cd' opacity='0.07'>${grain.join('')}</g>`;

const skyArt = `
<rect x='0' y='0' width='${W}' height='${FLOOR}' fill='#161a26'/>
<g>${stars.join('')}</g>
${moon}
${clouds}
${hills}
`;

const scene = {
  format: 'toon-scene',
  version: 1,
  width: W,
  height: H,
  fps: 30,
  duration: 30.5,
  background: '#161a26',
  characters: {maud: 'maud.toon.json'},
  camera: {x: 540, y: 960, zoom: 1},
  layers: [
    {id: 'sky', z: -100, parallax: 0.15, art: skyArt},
    {id: 'foreground', z: -40, parallax: 1, art: foreground},
    {id: 'grain', z: -30, parallax: 1, art: floorGrain},
  ],
  actors: [{id: 'maud', character: 'maud', x: 290, y: FLOOR, scale: 1.22}],
  script: [
    /* ------------------------- base idle loop ------------------------- */
    {at: 0, actor: 'maud', action: 'play', clip: 'idle', loop: true, layer: -1},

    /* Hook 0–5.55: "Every country has ghosts..." */
    {at: 0.2, actor: 'maud', action: 'pose', control: 'view', value: 'q50', duration: 0.4},
    {at: 0.3, actor: 'maud', action: 'pose', control: 'emotion', value: 'calm', duration: 0.3},
    {at: 0.35, actor: 'maud', action: 'lookAt', target: [790, 800]},
    {at: 1.15, actor: 'maud', action: 'play', clip: 'present', duration: 2.2, fadeIn: 0.2, fadeOut: 0.25},
    {at: 3.3, actor: 'maud', action: 'play', clip: 'point', duration: 1.8, fadeIn: 0.2, fadeOut: 0.25},

    /* Japan 5.55–12.7: "a ghost stays where the wrong happened." */
    {at: 5.7, actor: 'maud', action: 'pose', control: 'emotion', value: 'neutral', duration: 0.3},
    {at: 5.75, actor: 'maud', action: 'lookAt', target: [800, 780]},
    {at: 6.6, actor: 'maud', action: 'play', clip: 'present', duration: 2.0, fadeIn: 0.2, fadeOut: 0.2},
    {at: 8.3, actor: 'maud', action: 'play', clip: 'think', duration: 1.2, fadeIn: 0.15, fadeOut: 0.2},
    {at: 9.05, actor: 'maud', action: 'pose', control: 'emotion', value: 'surprised', duration: 0.25},
    {at: 9.15, actor: 'maud', action: 'play', clip: 'point', duration: 1.6, fadeIn: 0.15, fadeOut: 0.2},
    {at: 10.3, actor: 'maud', action: 'fx', type: 'question'},

    /* Mexico 12.7–17.2: "the dead come home one night a year." */
    {at: 12.85, actor: 'maud', action: 'pose', control: 'emotion', value: 'happy', duration: 0.3},
    {at: 12.9, actor: 'maud', action: 'play', clip: 'present', duration: 1.9, fadeIn: 0.2, fadeOut: 0.2},
    {at: 14.05, actor: 'maud', action: 'play', clip: 'clap', duration: 1.0, fadeIn: 0.1, fadeOut: 0.15},
    {at: 15.1, actor: 'maud', action: 'play', clip: 'wave', duration: 1.4, fadeIn: 0.15, fadeOut: 0.2},

    /* Ireland 17.2–25.0: "you don't see her. You hear her singing..." */
    {at: 17.35, actor: 'maud', action: 'pose', control: 'emotion', value: 'calm', duration: 0.3},
    {at: 17.4, actor: 'maud', action: 'play', clip: 'think', duration: 1.6, fadeIn: 0.2, fadeOut: 0.2},
    {at: 19.5, actor: 'maud', action: 'pose', control: 'emotion', value: 'surprised', duration: 0.3},
    {at: 19.55, actor: 'maud', action: 'play', clip: 'pointUp', duration: 2.4, fadeIn: 0.2, fadeOut: 0.25},
    {at: 21.7, actor: 'maud', action: 'pose', control: 'emotion', value: 'nervous', duration: 0.35},
    {at: 21.8, actor: 'maud', action: 'play', clip: 'present', duration: 2.0, fadeIn: 0.2, fadeOut: 0.25},

    /* Payoff 25.0–30.5: "It's what they need the dead for." */
    {at: 25.1, actor: 'maud', action: 'pose', control: 'emotion', value: 'calm', duration: 0.3},
    {at: 25.15, actor: 'maud', action: 'play', clip: 'present', duration: 2.1, fadeIn: 0.2, fadeOut: 0.25},
    {at: 27.6, actor: 'maud', action: 'pose', control: 'emotion', value: 'happy', duration: 0.3},
    {at: 27.7, actor: 'maud', action: 'play', clip: 'wave', duration: 1.8, fadeIn: 0.2, fadeOut: 0.3},

    /* ------------------------- camera beats ------------------------- */
    {at: 0, action: 'camera', zoom: 1.0, duration: 0.01},
    {at: 5.55, action: 'camera', zoom: 1.05, duration: 0.8},
    {at: 12.7, action: 'camera', punch: 0.04},
    {at: 12.8, action: 'camera', zoom: 1.04, duration: 0.8},
    {at: 17.2, action: 'camera', zoom: 1.07, duration: 0.8},
    {at: 22.0, action: 'camera', zoom: 1.1, duration: 0.8},
    {at: 25.0, action: 'camera', zoom: 1.0, duration: 1.0},
  ],
} as unknown as SceneDoc;

const v = validateScene(scene, {characters: {maud}});
if (!v.ok) {
  console.error('scene invalid:');
  for (const i of v.issues) console.error(`  ${i.path}: ${i.message}`);
  process.exit(1);
}
writeFileSync(resolve(OUT, 'ghosts.scene.json'), JSON.stringify(scene, null, 2));
console.log('src/toon/ghosts.scene.json written, validated OK');
