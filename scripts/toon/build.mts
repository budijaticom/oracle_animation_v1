/**
 * Builds the animeStudio trial assets:
 *   src/toon/nova.toon.json    — kit cartoon character (generated from a look)
 *   src/toon/lab.scene.json    — the 9:16 scene (set, script, camera)
 *
 * Run: npx tsx scripts/toon/build.mts
 */
import {writeFileSync, mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {cartoonCharacter, cartoonInfo, type CartoonLook} from '@anime-studio/kit';
import {validateScene, type SceneDoc} from '@anime-studio/core';

const OUT = resolve('src/toon');
mkdirSync(OUT, {recursive: true});

/* ------------------------------- characters ------------------------------ */

const novaLook: CartoonLook = {
  name: 'Nova',
  build: 'woman',
  female: true,
  tall: 1.0,
  skin: '#e0a878',
  hair: 'bun',
  hairColor: '#2a1c16',
  top: 'blazer',
  topColor: '#f6f0e2', // shirt
  top2: '#1f7a74', // jacket
  bottom: 'pants',
  bottomColor: '#27343d',
  shoes: 'sneakers',
  shoeColor: '#e4572e',
  glasses: true,
  earrings: true,
  accent: '#e9c46a',
};

const nova = cartoonCharacter(novaLook, {style: 'cartoon'});
writeFileSync(resolve(OUT, 'nova.toon.json'), JSON.stringify(nova, null, 2));
const info = cartoonInfo(nova, novaLook);
console.log(`nova: ${info.height.toFixed(0)}px tall, hand at ${JSON.stringify(info.hand)}`);

/* ---------------------------------- set ---------------------------------- */

const W = 1080;
const H = 1920;
const FLOOR = 1560;

// Chalk doodle: a small 3-2-1 network drawn in chalk above Nova's head.
const chalk = (s: string) => s;
const inputs = [
  [250, 470],
  [250, 545],
  [250, 620],
] as const;
const hidden = [
  [505, 505],
  [505, 585],
] as const;
const outputs = [[760, 545]] as const;

const lines: string[] = [];
for (const a of inputs) for (const b of hidden) lines.push(`<line x1='${a[0]}' y1='${a[1]}' x2='${b[0]}' y2='${b[1]}'/>`);
for (const a of hidden) for (const b of outputs) lines.push(`<line x1='${a[0]}' y1='${a[1]}' x2='${b[0]}' y2='${b[1]}'/>`);
const nodes: string[] = [
  ...inputs.map(([x, y]) => `<circle cx='${x}' cy='${y}' r='20'/>`),
  ...hidden.map(([x, y]) => `<circle cx='${x}' cy='${y}' r='20'/>`),
  ...outputs.map(([x, y]) => `<circle cx='${x}' cy='${y}' r='24'/>`),
];

const boardArt = chalk(`
<g>
  <rect x='110' y='352' width='860' height='668' rx='20' fill='#8a5a32'/>
  <rect x='110' y='352' width='860' height='668' rx='20' fill='#000' opacity='0.12' transform='translate(0 8)'/>
  <rect x='138' y='380' width='804' height='612' rx='10' fill='#2f4858'/>
  <g fill='none' stroke='#f7f3e8' stroke-width='5' stroke-linecap='round' opacity='0.78'>${lines.join('')}</g>
  <g fill='#2f4858' stroke='#f7f3e8' stroke-width='5' opacity='0.9'>${nodes.join('')}</g>
  <path d='M 300 705 C 420 690 620 720 800 700' fill='none' stroke='#f7f3e8' stroke-width='4' stroke-linecap='round' opacity='0.45'/>
  <rect x='104' y='1018' width='872' height='26' rx='8' fill='#6f4527'/>
  <rect x='180' y='1008' width='70' height='10' rx='4' fill='#f7f3e8'/>
  <rect x='270' y='1009' width='55' height='9' rx='4' fill='#e9c46a'/>
</g>`);

const plantArt = `
<g>
  <path d='M 918 1560 C 905 1490 885 1450 838 1408 C 888 1412 922 1450 934 1502 Z' fill='#3f7d5a'/>
  <path d='M 950 1560 C 962 1470 990 1428 1030 1400 C 992 1424 972 1470 968 1516 Z' fill='#2f6b4a'/>
  <path d='M 934 1520 C 925 1400 925 1320 945 1250 C 962 1320 960 1410 950 1510 Z' fill='#4a8f66'/>
  <path d='M 936 1500 C 900 1420 862 1380 820 1358 C 866 1356 918 1392 946 1470 Z' fill='#4a8f66'/>
  <path d='M 952 1508 C 982 1430 1020 1396 1058 1380 C 1020 1420 992 1470 968 1520 Z' fill='#3f7d5a'/>
  <path d='M 884 1470 L 992 1470 L 978 1560 L 898 1560 Z' fill='#c95f3d'/>
  <rect x='872' y='1446' width='132' height='30' rx='9' fill='#a84c2f'/>
</g>`;

/* --------------------------------- scene --------------------------------- */

const scene = {
  format: 'toon-scene',
  version: 1,
  width: W,
  height: H,
  fps: 30,
  duration: 10,
  background: '#f2e7d0',
  characters: {nova: 'nova.toon.json'},
  camera: {x: 540, y: 1010, zoom: 1.06},
  layers: [
    {
      id: 'wall',
      z: -100,
      parallax: 0,
      art: `<rect x='0' y='0' width='${W}' height='${FLOOR}' fill='#f2e7d0'/>
            <rect x='0' y='1500' width='${W}' height='60' fill='#e7d8bb'/>`,
    },
    {id: 'board', z: -90, parallax: 0.25, art: boardArt},
    {id: 'plant', z: -50, parallax: 0.6, art: plantArt},
    {
      id: 'floor',
      z: -60,
      parallax: 1,
      art: `<rect x='-400' y='${FLOOR}' width='1880' height='420' fill='#d9b88c'/>
            <rect x='-400' y='${FLOOR - 6}' width='1880' height='8' fill='#2a231c' opacity='0.8'/>
            <ellipse cx='520' cy='1606' rx='275' ry='34' fill='#b98e5f' opacity='0.55'/>`,
    },
  ],
  actors: [{id: 'nova', character: 'nova', x: -180, y: FLOOR, scale: 1.5}],
  script: [
    // Base layer: idle loops under everything
    {at: 0, actor: 'nova', action: 'play', clip: 'idle', loop: true, layer: -1},

    // Beat 1 — walks in
    {at: 0, actor: 'nova', action: 'walkTo', x: 500, duration: 1.55},

    // Beat 2 — turns to camera, waves hello
    {at: 1.55, actor: 'nova', action: 'pose', control: 'view', value: 'front', duration: 0.35},
    {at: 1.5, actor: 'nova', action: 'lookAt', target: null},
    {at: 1.6, actor: 'nova', action: 'pose', control: 'emotion', value: 'happy', duration: 0.3},
    {at: 1.95, actor: 'nova', action: 'play', clip: 'wave', duration: 1.4, fadeIn: 0.2, fadeOut: 0.25},

    // Beat 3 — thinks about the question on the board
    {at: 3.5, actor: 'nova', action: 'pose', control: 'emotion', value: 'calm', duration: 0.3},
    {at: 3.45, actor: 'nova', action: 'lookAt', target: [540, 560]},
    {at: 3.55, actor: 'nova', action: 'play', clip: 'think', duration: 1.6, fadeIn: 0.25, fadeOut: 0.2},

    // Beat 4 — gets it: lightbulb, points up
    {at: 5.1, actor: 'nova', action: 'pose', control: 'emotion', value: 'excited', duration: 0.25},
    {at: 5.15, actor: 'nova', action: 'fx', type: 'lightbulb'},
    {at: 5.3, actor: 'nova', action: 'play', clip: 'pointUp', duration: 1.3, fadeIn: 0.2, fadeOut: 0.2},

    // Beat 5 — presents the idea to the viewer
    {at: 6.6, actor: 'nova', action: 'lookAt', target: null},
    {at: 6.65, actor: 'nova', action: 'play', clip: 'present', duration: 1.55, fadeIn: 0.25, fadeOut: 0.25},
    {at: 6.7, actor: 'nova', action: 'pose', control: 'emotion', value: 'happy', duration: 0.3},

    // Beat 6 — cheer, then hold
    {at: 8.2, actor: 'nova', action: 'play', clip: 'cheer', duration: 1.3, fadeIn: 0.2, fadeOut: 0.3},

    // Camera
    {at: 3.6, action: 'camera', zoom: 1.18, duration: 1.4},
    {at: 5.15, action: 'camera', punch: 0.08},
    {at: 6.4, action: 'camera', zoom: 1.06, duration: 1.2},
    {at: 8.2, action: 'camera', punch: 0.06},
  ],
} as unknown as SceneDoc;

const v = validateScene(scene, {characters: {nova}});
if (!v.ok) {
  console.error('scene invalid:');
  for (const i of v.issues) console.error(`  ${i.path}: ${i.message}`);
  process.exit(1);
}
writeFileSync(resolve(OUT, 'lab.scene.json'), JSON.stringify(scene, null, 2));
console.log('src/toon/lab.scene.json written, validated OK');
