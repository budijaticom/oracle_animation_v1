/**
 * Builds the animeStudio assets for "Can AI replace human work?":
 *   src/toon/june.toon.json           — kit flat-style human character (June)
 *   src/toon/unit.toon.json           — robot blob (Unit, the AI worker)
 *   src/toon/ai-replace.scene.json    — 9:16 scene (office set, actors, camera, script)
 *
 * Run: npx tsx scripts/toon/build-ai-replace.mts
 */
import {writeFileSync, mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {
  cartoonCharacter,
  cartoonInfo,
  blobCharacter,
  cartoonAnatomy,
  styledAnatomy,
  type CartoonLook,
} from '@anime-studio/kit';
import {validateScene, type SceneDoc} from '@anime-studio/core';

const OUT = resolve('src/toon');
mkdirSync(OUT, {recursive: true});

/* ------------------------------- characters ------------------------------ */

const juneLook: CartoonLook = {
  name: 'June',
  build: 'woman',
  female: true,
  tall: 1.0,
  skin: '#e3b48a',
  hair: 'long',
  hairColor: '#2e211a',
  top: 'shirt',
  topColor: '#f4efe1',
  bottom: 'pants',
  bottomColor: '#2f4354',
  shoes: 'sneakers',
  shoeColor: '#c4402a',
  accent: '#e2532f',
};

// Flat style's tube arms size the wristRadius from limbs.arm, so a shorter
// forearm/wrist (arms 11/10) plus a smaller hand (7) is how the kit shortens
// hands; flat style itself has no hand-length toggle. Keep the rest of the
// flat-style anatomy by spreading styledAnatomy's output.
const flatJuneAnatomy = styledAnatomy(cartoonAnatomy(juneLook), 'flat', juneLook);
const june = cartoonCharacter(juneLook, {
  style: 'flat',
  anatomy: {
    ...flatJuneAnatomy,
    body: {...flatJuneAnatomy.body},
    face: {...flatJuneAnatomy.face},
    physics: {...flatJuneAnatomy.physics},
    limbs: {...flatJuneAnatomy.limbs, arm: [11, 10], hand: 7},
  },
});
writeFileSync(resolve(OUT, 'june.toon.json'), JSON.stringify(june, null, 2));
const jinfo = cartoonInfo(june, juneLook);
console.log(`june: ${jinfo.height.toFixed(0)}px tall, hand at ${JSON.stringify(jinfo.hand)}`);

const unit = blobCharacter({
  name: 'Unit',
  color: '#e8e2d2',
  color2: '#c9c2ae',
  height: 210,
  width: 0.95,
  arms: true,
  antennae: true,
  robot: {metal: '#e8e2d2', led: '#e23d1f'},
});
writeFileSync(resolve(OUT, 'unit.toon.json'), JSON.stringify(unit, null, 2));
console.log('unit: blob robot built');

/* ---------------------------------- set ---------------------------------- */

const W = 1080;
const H = 1920;
const FLOOR = 1400;

// Riso-print office wall: cream paper, ink lines, one signal-red accent,
// halftone dot texture. The top area (y < 660) is kept clear for the
// Remotion typography overlays; characters stand on the floor at y=FLOOR
// and the caption band sits below the floor line (bottom ~360px).
const dots: string[] = [];
for (let y = 40; y < FLOOR - 80; y += 26) {
  for (let x = 40 + ((y / 26) % 2) * 13; x < W - 20; x += 26) {
    dots.push(`<circle cx='${x}' cy='${y}' r='1.7'/>`);
  }
}

const wallArt = `
<rect x='0' y='0' width='${W}' height='${FLOOR}' fill='#efe6d4'/>
<g fill='#191713' opacity='0.08'>${dots.join('')}</g>
<rect x='0' y='${FLOOR}' width='${W}' height='${H - FLOOR}' fill='#e0d3b8'/>
<rect x='0' y='${FLOOR - 6}' width='${W}' height='7' fill='#191713' opacity='0.75'/>
`;

// A pinned chart sheet behind the characters: a 12-bar chart with one
// signal-red bar highlighted.
const bars: string[] = [];
for (let i = 0; i < 12; i++) {
  const h = 26 + ((i * 37) % 70);
  bars.push(`<rect x='${150 + i * 46}' y='${1000 - h}' width='28' height='${h}' fill='${i === 9 ? '#e23d1f' : '#191713'}' opacity='${i === 9 ? 1 : 0.82}'/>`);
}
const wallChart = `
<g transform='rotate(-1.4 480 890)'>
  <rect x='96' y='770' width='780' height='300' fill='#f7f0e1' stroke='#191713' stroke-width='4'/>
  <rect x='96' y='770' width='780' height='44' fill='#191713'/>
  <rect x='122' y='786' width='120' height='10' fill='#efe6d4'/>
  <line x1='130' y1='950' x2='850' y2='950' stroke='#191713' stroke-width='3'/>
  ${bars.join('')}
  <circle cx='648' cy='830' r='9' fill='#e23d1f'/>
</g>`;

// Filing cabinet on the left, a floor lamp on the right. The lamp is fully
// visible (shade + pole + base) AND fully inside the zoomed frame: at the
// deepest zoom (1.1) the right visible edge is x = 540 + 540/1.1 ≈ 1030,
// so everything right of that is capped at x = 1026. Placed clear of Unit's
// body (Unit sits at x=760, ~155 px half-width → lamp pole at 928 is clear).
const furniture = `
<g>
  <rect x='40' y='1060' width='150' height='340' fill='#c9bda3' stroke='#191713' stroke-width='4'/>
  <rect x='40' y='1140' width='150' height='4' fill='#191713'/>
  <rect x='40' y='1224' width='150' height='4' fill='#191713'/>
  <rect x='40' y='1308' width='150' height='4' fill='#191713'/>
  <rect x='90' y='1098' width='50' height='10' fill='#191713'/>
  <rect x='90' y='1174' width='50' height='10' fill='#191713'/>
  <rect x='90' y='1258' width='50' height='10' fill='#191713'/>
  <rect x='90' y='1342' width='50' height='10' fill='#191713'/>
  <rect x='922' y='1010' width='12' height='390' fill='#191713'/>
  <polygon points='928,952 867,1066 989,1066' fill='#e23d1f' stroke='#191713' stroke-width='4'/>
  <rect x='867' y='1390' width='122' height='12' fill='#191713'/>
</g>`;

const scene = {
  format: 'toon-scene',
  version: 1,
  width: W,
  height: H,
  fps: 30,
  duration: 44,
  background: '#efe6d4',
  characters: {june: 'june.toon.json', unit: 'unit.toon.json'},
  camera: {x: 540, y: 960, zoom: 1}, // (overrides below via camera actions)
  layers: [
    {id: 'wall', z: -100, parallax: 0, art: wallArt},
    {id: 'chart', z: -90, parallax: 0.35, art: wallChart},
    {id: 'furniture', z: -60, parallax: 0.8, art: furniture},
    {
      id: 'floor',
      z: -50,
      parallax: 1,
      art: `<ellipse cx='540' cy='${FLOOR + 4}' rx='430' ry='26' fill='#b9a887' opacity='0.5'/>`,
    },
  ],
  actors: [
    {id: 'june', character: 'june', x: 300, y: FLOOR, scale: 1.15},
    {id: 'unit', character: 'unit', x: 760, y: FLOOR, scale: 1.3},
  ],
  script: [
    /* ------------------------- base idle loops ------------------------- */
    {at: 0, actor: 'june', action: 'play', clip: 'idle', loop: true, layer: -1},
    {at: 0, actor: 'unit', action: 'play', clip: 'idle', loop: true, layer: -1},

    /* -------- Hook 0.0–2.1: "Can AI take your job?" -------- */
    // June looks at Unit, thinking; Unit looks back.
    {at: 0.15, actor: 'june', action: 'pose', control: 'emotion', value: 'calm', duration: 0.3},
    {at: 0.2, actor: 'june', action: 'lookAt', target: 'unit'},
    {at: 0.3, actor: 'june', action: 'pose', control: 'view', value: 'front', duration: 0.4},
    {at: 0.4, actor: 'june', action: 'play', clip: 'think', duration: 1.5, fadeIn: 0.2, fadeOut: 0.2},
    {at: 1.35, actor: 'june', action: 'fx', type: 'question'},

    /* ---- 2.1–5.1: "For the repetitive parts — yes." ---- */
    {at: 2.2, actor: 'june', action: 'pose', control: 'emotion', value: 'happy', duration: 0.3},
    {at: 2.25, actor: 'june', action: 'play', clip: 'present', duration: 1.9, fadeIn: 0.2, fadeOut: 0.25},
    {at: 2.35, actor: 'june', action: 'lookAt', target: null},
    {at: 3.55, actor: 'unit', action: 'play', clip: 'wave', duration: 1.2, fadeIn: 0.15, fadeOut: 0.2},
    {at: 4.3, actor: 'june', action: 'play', clip: 'clap', duration: 0.8, fadeIn: 0.1, fadeOut: 0.15},

    /* ---- 5.1–11.2: typing/sorting/reports — fast, doesn't get tired ---- */
    {at: 5.1, actor: 'june', action: 'pose', control: 'view', value: 'q50', duration: 0.25},
    {at: 5.15, actor: 'june', action: 'lookAt', target: 'unit'},
    {at: 5.25, actor: 'unit', action: 'play', clip: 'talk', duration: 1.4, fadeIn: 0.1, fadeOut: 0.15},
    {at: 6.4, actor: 'unit', action: 'play', clip: 'shake', duration: 0.8, fadeIn: 0.1, fadeOut: 0.15},
    {at: 7.25, actor: 'unit', action: 'play', clip: 'talk', duration: 1.0, fadeIn: 0.1, fadeOut: 0.15},
    {at: 8.3, actor: 'unit', action: 'play', clip: 'bounce', duration: 1.2, fadeIn: 0.15, fadeOut: 0.2},
    {at: 9.6, actor: 'unit', action: 'play', clip: 'cheer', duration: 1.3, fadeIn: 0.15, fadeOut: 0.25},
    {at: 9.7, actor: 'june', action: 'pose', control: 'emotion', value: 'starry', duration: 0.3},

    /* --- 11.4–17.5: 300 pages in a minute vs. a day --- */
    {at: 11.5, actor: 'june', action: 'pose', control: 'view', value: 'front', duration: 0.4},
    {at: 11.55, actor: 'june', action: 'play', clip: 'think', duration: 2.4, fadeIn: 0.25, fadeOut: 0.25},
    {at: 12.1, actor: 'unit', action: 'pose', control: 'emotion', value: 'determined', duration: 0.3},
    {at: 14.0, actor: 'unit', action: 'play', clip: 'cheer', duration: 1.2, fadeIn: 0.15, fadeOut: 0.2},
    {at: 15.5, actor: 'june', action: 'pose', control: 'emotion', value: 'nervous', duration: 0.35},
    {at: 15.55, actor: 'june', action: 'play', clip: 'tired', duration: 1.7, fadeIn: 0.2, fadeOut: 0.2},

    /* --- 17.6–20.05: "But it can't do three things." --- */
    {at: 17.7, actor: 'june', action: 'pose', control: 'view', value: 'front', duration: 0.3},
    {at: 17.75, actor: 'june', action: 'pose', control: 'emotion', value: 'determined', duration: 0.3},
    {at: 17.8, actor: 'june', action: 'lookAt', target: null},
    {at: 17.9, actor: 'june', action: 'play', clip: 'pointUp', duration: 1.6, fadeIn: 0.2, fadeOut: 0.2},
    {at: 18.2, actor: 'unit', action: 'pose', control: 'emotion', value: 'surprised', duration: 0.3},
    {at: 18.3, actor: 'unit', action: 'play', clip: 'squish', duration: 1.0, fadeIn: 0.15, fadeOut: 0.2},

    /* --- 20.1–23.55: 01 — notice the problem nobody asked about --- */
    {at: 20.2, actor: 'june', action: 'pose', control: 'emotion', value: 'starry', duration: 0.3},
    {at: 20.3, actor: 'june', action: 'lookAt', target: [832, 760]},
    {at: 20.45, actor: 'june', action: 'play', clip: 'point', duration: 2.4, fadeIn: 0.2, fadeOut: 0.25},
    {at: 20.5, actor: 'unit', action: 'play', clip: 'shake', duration: 1.2, fadeIn: 0.15, fadeOut: 0.2},
    {at: 21.9, actor: 'june', action: 'fx', type: 'surprise'},
    {at: 22.2, actor: 'june', action: 'play', clip: 'pointUp', duration: 1.35, fadeIn: 0.15, fadeOut: 0.2},

    /* --- 23.6–26.35: 02 — own the result — you do --- */
    {at: 23.7, actor: 'june', action: 'pose', control: 'view', value: 'front', duration: 0.3},
    {at: 23.75, actor: 'june', action: 'pose', control: 'emotion', value: 'determined', duration: 0.3},
    {at: 23.85, actor: 'june', action: 'lookAt', target: null},
    {at: 23.95, actor: 'june', action: 'play', clip: 'present', duration: 1.9, fadeIn: 0.2, fadeOut: 0.25},
    {at: 25.3, actor: 'june', action: 'play', clip: 'clap', duration: 0.9, fadeIn: 0.1, fadeOut: 0.15},
    {at: 24.2, actor: 'unit', action: 'pose', control: 'emotion', value: 'neutral', duration: 0.3},

    /* --- 26.5–28.7: 03 — want the work --- */
    {at: 26.6, actor: 'june', action: 'pose', control: 'emotion', value: 'excited', duration: 0.3},
    {at: 26.65, actor: 'june', action: 'play', clip: 'cheer', duration: 1.6, fadeIn: 0.2, fadeOut: 0.25},
    {at: 26.8, actor: 'unit', action: 'play', clip: 'idle', loop: true, layer: -1},
    {at: 27.1, actor: 'unit', action: 'pose', control: 'emotion', value: 'sad', duration: 0.3},

    /* --- 28.9–33.55: not replacement — partnership --- */
    {at: 28.95, actor: 'june', action: 'pose', control: 'view', value: 'front', duration: 0.3},
    {at: 29.0, actor: 'june', action: 'pose', control: 'emotion', value: 'happy', duration: 0.3},
    {at: 29.05, actor: 'june', action: 'play', clip: 'present', duration: 1.8, fadeIn: 0.2, fadeOut: 0.25},
    // Reset Unit from the earlier sad hold to neutral here so the partnership
    // pitch doesn't carry a lingering frown (previously held sad → 31.7).
    {at: 28.9, actor: 'unit', action: 'pose', control: 'emotion', value: 'neutral', duration: 0.4},
    {at: 31.55, actor: 'june', action: 'play', clip: 'cheer', duration: 1.9, fadeIn: 0.2, fadeOut: 0.3},
    {at: 31.7, actor: 'unit', action: 'pose', control: 'emotion', value: 'happy', duration: 0.3},
    {at: 31.75, actor: 'unit', action: 'play', clip: 'cheer', duration: 1.9, fadeIn: 0.2, fadeOut: 0.3},
    {at: 32.0, actor: 'june', action: 'fx', type: 'sparkle'},
    {at: 32.1, actor: 'unit', action: 'fx', type: 'sparkle'},

    /* --- 33.6–37.45: AI does the repetition. You do the thinking. --- */
    {at: 33.7, actor: 'unit', action: 'pose', control: 'emotion', value: 'happy', duration: 0.3},
    {at: 33.75, actor: 'unit', action: 'play', clip: 'bounce', duration: 1.6, fadeIn: 0.15, fadeOut: 0.2},
    {at: 35.75, actor: 'june', action: 'pose', control: 'emotion', value: 'starry', duration: 0.3},
    {at: 35.8, actor: 'june', action: 'play', clip: 'think', duration: 1.6, fadeIn: 0.2, fadeOut: 0.2},
    {at: 36.0, actor: 'june', action: 'fx', type: 'lightbulb'},
    // Staging beat 10: the camera leans in on Unit while it bounces — the
    // one beat framed on the AI rather than the centered two-shot.
    {at: 33.6, action: 'camera', x: 640, y: 940, zoom: 1.09, duration: 0.9},

    /* --- 37.6–44: "The jobs that change are the ones that wait." + hold --- */
    {at: 37.7, actor: 'june', action: 'pose', control: 'view', value: 'front', duration: 0.3},
    {at: 37.75, actor: 'june', action: 'pose', control: 'emotion', value: 'calm', duration: 0.3},
    {at: 37.8, actor: 'june', action: 'lookAt', target: null},
    {at: 37.85, actor: 'june', action: 'play', clip: 'wave', duration: 1.8, fadeIn: 0.2, fadeOut: 0.3},
    {at: 38.0, actor: 'unit', action: 'pose', control: 'emotion', value: 'happy', duration: 0.3},
    {at: 38.1, actor: 'unit', action: 'play', clip: 'wave', duration: 1.6, fadeIn: 0.15, fadeOut: 0.3},
    // Staging beat 11 (end card): wide two-shot again so the closing frame
    // reads as the full office, and the loop back to beat 1.
    {at: 40.0, action: 'camera', x: 540, y: 960, zoom: 1.02, duration: 1.2},
    // Keep the end card alive through the hold: Unit does a small hop.
    {at: 41.0, actor: 'unit', action: 'play', clip: 'hop', duration: 1.1, fadeIn: 0.15, fadeOut: 0.2},

    /* ------------------------- camera beats ------------------------- */
    {at: 0, action: 'camera', zoom: 1.0, duration: 0.01},
    {at: 2.1, action: 'camera', zoom: 1.06, duration: 0.8},
    {at: 7.5, action: 'camera', zoom: 1.1, duration: 1.0},
    {at: 11.3, action: 'camera', zoom: 1.04, duration: 0.9},
    {at: 17.5, action: 'camera', zoom: 1.08, duration: 0.7},
    {at: 17.9, action: 'camera', punch: 0.05},
    {at: 29.0, action: 'camera', zoom: 1.05, duration: 0.8},
    {at: 31.6, action: 'camera', punch: 0.06},
    // The 33.6 push-to-Unit is handled by the staging camera in the script body.
    {at: 37.6, action: 'camera', zoom: 1.0, duration: 0.9},
  ],
} as unknown as SceneDoc;

const v = validateScene(scene, {characters: {june, unit}});
if (!v.ok) {
  console.error('scene invalid:');
  for (const i of v.issues) console.error(`  ${i.path}: ${i.message}`);
  process.exit(1);
}
writeFileSync(resolve(OUT, 'ai-replace.scene.json'), JSON.stringify(scene, null, 2));
console.log('src/toon/ai-replace.scene.json written, validated OK');
