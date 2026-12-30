/** Every rig at the limits of its controls, one row per rig. Check joints, hands and faces by eye. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CryptoKid} from '../characters/CryptoKid';
import {HelperRobot} from '../characters/HelperRobot';
import {Baby, Preschool, Toddler} from '../characters/KidsCast';
import {NeuronKid} from '../characters/NeuronKid';
import {Person} from '../characters/Person';
import {Presenter} from '../characters/Presenter';
import Starfish from '../characters/Starfish';
import {StudentKid} from '../characters/StudentKid';
import {TabbyCat} from '../characters/TabbyCat';
import {Worker} from '../characters/Worker';
import {theme} from '../theme';
import {fillFor, cssGradient, GradientDefs} from '../styles/gradient';

type Row = {name: string; scale: number; y: number; poses: [string, React.ReactNode][]};

const ROWS: Row[] = [
  {name: 'NeuronKid', scale: 0.6, y: 190, poses: [
    ['point 0', <NeuronKid />], ['point .5', <NeuronKid point={0.5} />], ['point 1', <NeuronKid point={1} />],
    ['surprised', <NeuronKid surprised point={0.7} />], ['thinking', <NeuronKid thinking />], ['blink, tilt', <NeuronKid blink tilt={-8} />],
  ]},
  {name: 'CryptoKid', scale: 0.6, y: 190, poses: [
    ['point 0', <CryptoKid />], ['point .5', <CryptoKid point={0.5} />], ['point 1', <CryptoKid point={1} />],
    ['surprised', <CryptoKid surprised />], ['happy', <CryptoKid happy />], ['no key, blink', <CryptoKid showKey={false} blink />],
  ]},
  {name: 'Worker', scale: 0.48, y: 180, poses: [
    ['charge 1', <Worker charge={1} happy />], ['charge .5', <Worker charge={0.5} />], ['charge 0', <Worker charge={0} tired />],
    ['slump 12', <Worker charge={0.2} worried slump={12} />], ['no desk', <Worker desk={false} />], ['no desk, slump', <Worker desk={false} charge={0.2} slump={12} tired />],
  ]},
  {name: 'Presenter', scale: 0.5, y: 260, poses: [
    ['calm', <Presenter />], ['open .5', <Presenter open={0.5} />], ['open 1', <Presenter open={1} />],
    ['shock, open 1', <Presenter mood="shock" open={1} />], ['confused', <Presenter mood="confused" />], ['blink / blank', <Presenter blank />],
  ]},
  {name: 'StudentKid', scale: 0.3, y: 190, poses: [
    ['full stand', <StudentKid body="full" mood="happy" />], ['full walk', <StudentKid body="full" pose="walk" t={0.24} />],
    ['full sit', <StudentKid body="full" pose="sit" mood="curious" />], ['eat spoon', <StudentKid body="full" pose="eat" hold="spoon" />],
    ['book', <StudentKid body="full" hold="book" mood="happy" />], ['cry turn', <StudentKid body="full" pose="turn" mood="cry" />],
  ]},

  {name: 'Toddler', scale: 0.52, y: 350, poses: [
    ['stand pink pants', <Toddler bottom="#e56b9f" shoe="#3b5b8c" />], ['waddle blue pants', <Toddler pose="waddle" t={0.24} bottom="#3b5b8c" />], ['sit floor', <Toddler pose="sit-floor" mood="curious" />],
    ['highchair', <Toddler pose="sit-highchair" mood="cry" hair="boy" outfit="#8fc3e8" />], ['reach', <Toddler pose="reach" mood="surprised" />], ['push plate', <Toddler pose="push-plate" mood="sad" />],
  ]},
  {name: 'Toddler', scale: 0.52, y: 350, poses: [
    ['turn head', <Toddler pose="turn-head" mood="sad" />], ['hug', <Toddler pose="hug" mood="laugh" />], ['hold cup', <Toddler hold="cup" />],
    ['hold spoon', <Toddler hold="spoon" mood="curious" />], ['hold toy', <Toddler hold="toy" hair="boy" outfit="#7fb069" />], ['sleepy', <Toddler mood="sleepy" />],
  ]},
  {name: 'Baby', scale: 0.52, y: 350, poses: [
    ['lie', <Baby pose="lie" t={0.24} />], ['tummy', <Baby pose="tummy" mood="curious" />], ['crawl', <Baby pose="crawl" t={0.24} />],
    ['sit pink bottom', <Baby pose="sit" bottom="#f4a7b9" />], ['held', <Baby pose="held" pacifier t={0.24} />], ['highchair', <Baby pose="highchair" mood="laugh" outfit="#f4a7b9" />],
  ]},
  {name: 'Baby', scale: 0.52, y: 350, poses: [
    ['reach', <Baby pose="reach" mood="surprised" />], ['cry', <Baby pose="sit" mood="cry" />], ['sleep', <Baby pose="lie" mood="sleepy" pacifier />],
    ['smile boy', <Baby pose="sit" hair="boy" outfit="#7fb069" />], ['girl', <Baby pose="sit" hair="girl" outfit="#f4a7b9" />], ['no pacifier', <Baby pose="held" mood="curious" />],
  ]},
  {name: 'Preschool', scale: 0.46, y: 360, poses: [
    ['stand blue pants', <Preschool bottom="#3b5b8c" shoe="#e56b9f" />], ['walk green pants', <Preschool pose="walk" t={0.24} bottom="#4e7d3a" />], ['run', <Preschool pose="run" mood="laugh" t={0.24} />],
    ['sit', <Preschool pose="sit" mood="curious" />], ['point purple pants', <Preschool pose="point" mood="surprised" bottom="#7a4e9e" />], ['turn', <Preschool pose="turn" mood="sad" />],
  ]},
  {name: 'Preschool', scale: 0.46, y: 360, poses: [
    ['hold book', <Preschool hold="book" hair="girl" outfit="#f4a7b9" />], ['hold toy', <Preschool hold="toy" />], ['cry', <Preschool mood="cry" />],
    ['laugh', <Preschool mood="laugh" hair="girl" />], ['sleepy', <Preschool mood="sleepy" />], ['facing left', <Preschool pose="walk" facing={-1} t={0.24} />],
  ]},
  {name: 'HelperRobot', scale: 0.55, y: 210, poses: [
    ['arm 0', <HelperRobot />], ['arm -45', <HelperRobot arm={-45} mood="happy" />], ['arm -90', <HelperRobot arm={-90} mood="surprised" />],
    ['arm 60', <HelperRobot arm={60} mood="sad" />], ['curious', <HelperRobot mood="curious" />], ['blink', <HelperRobot blink />],
  ]},
  {name: 'TabbyCat', scale: 0.5, y: 190, poses: [
    ['legs 1', <TabbyCat />], ['legs 0', <TabbyCat legs={0} />], ['hind .3, sway', <TabbyCat legs={0.55} hindLegs={0.3} sway={16} />],
    ['front half', <TabbyCat part="front" />], ['rear half', <TabbyCat part="rear" sway={-16} />], ['scared, blink', <TabbyCat scared blink />],
  ]},
  {name: 'Starfish', scale: 0.65, y: 180, poses: [
    ['open', <Starfish />], ['blink', <Starfish blink />], ['worried', <Starfish worried />],
    ['worried, blink', <Starfish worried blink />], ['teal fill r 110', <Starfish r={110} fill="#2e8b7d" />], ['outline', <Starfish outline fill="none" />],
  ]},
  {name: 'Person', scale: 0.42, y: 340, poses: [
    ['sit', <Person pose="sit" />], ['walk a', <Person pose="walk" t={0.22} />], ['walk b', <Person pose="walk" t={0.67} />],
    ['point left', <Person pose="point" facing={-1} role="teacher" />], ['talking', <Person open={0.8} role="mother" mood="sad" />], ['sit, scammer', <Person pose="sit" role="scammer" mood="sly" />],
  ]},
];

export const RIGS_HEIGHT = ROWS.length * 420;

export const RigSheet: React.FC = () => (
  <AbsoluteFill style={{background: cssGradient('#f5edda', 'strong')}}>
    <svg width={2400} height={RIGS_HEIGHT}>
      {ROWS.map((row, r) => (
        <g key={row.name} transform={`translate(0 ${r * 420})`}>
          <path d="M0 418 h2400" stroke={fillFor('#c9bda0')} strokeWidth={4} />
          {row.poses.map(([label, node], i) => (
            <g key={label}>
              <g transform={`translate(${200 + i * 400} ${row.y}) scale(${row.scale})`}>{node}</g>
              <text x={200 + i * 400} y={406} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={800} fontSize={28} fill={fillFor('#26180e')}>{`${row.name} · ${label}`}</text>
            </g>
          ))}
        </g>
      ))}
    </svg>
    <GradientDefs />
  </AbsoluteFill>
);
