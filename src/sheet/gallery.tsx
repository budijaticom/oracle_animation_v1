/** Stills of every asset, for checking by eye. Run `npm run gallery`, then look in out/gallery/. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Bedroom, Classroom, DiningRoom, Office, ServerRoom, Street, FLOOR} from '../backgrounds/places';
import {Person, type PersonMood, type Pose, type Role} from '../characters/Person';
import {Flow} from '../motion/effects';
import {Money} from '../props/Money';
import {Cup, HighChair, Plate, Spoon} from '../props/parenting';
import {Phone} from '../props/Phone';
import {Shield} from '../props/Shield';
import {BarChart, ChatWindow, Database, DocumentSheet, Laptop, Lock, Magnifier} from '../props/tech';
import {theme} from '../theme';
import {Sky} from '../backgrounds/Sky';
import {Pill, Title} from '../props/Label';
import {vivid} from '../styles/vivid';
import {fillFor, cssGradient, GradientDefs} from '../styles/gradient';

const Label: React.FC<{x: number; y: number; children: string; size?: number}> = ({x, y, children, size = 28}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={800} fontSize={size} fill={fillFor('#26180e')} stroke={fillFor('#fff')} strokeWidth={8} paintOrder="stroke">{children}</text>
);

const Sheet: React.FC<{width: number; height: number; under?: React.ReactNode; children: React.ReactNode}> = ({width, height, under, children}) => (
  <AbsoluteFill style={{background: cssGradient('#f5edda', 'strong')}}>
    {under}
    <svg width={width} height={height} style={{position: 'absolute'}}>{children}</svg>
    <GradientDefs />
  </AbsoluteFill>
);

const ROLES: Role[] = ['student', 'teacher', 'mother', 'father', 'scammer'];
const POSES: Pose[] = ['stand', 'walk', 'sit', 'point', 'wave'];
const MOODS: PersonMood[] = ['neutral', 'happy', 'curious', 'surprised', 'sad', 'sly'];

export const PeopleSheet: React.FC = () => (
  <Sheet width={2000} height={2500}>
    {ROLES.map((role, r) =>
      POSES.map((pose, p) => (
        <g key={role + pose}>
          <g transform={`translate(${200 + p * 400} ${430 + r * 490}) scale(0.55)`}>
            <Person role={role} pose={pose} mood={MOODS[(r + p) % MOODS.length]} t={0.2} />
          </g>
          <Label x={200 + p * 400} y={472 + r * 490}>{`${role} · ${pose} · ${MOODS[(r + p) % MOODS.length]}`}</Label>
        </g>
      )),
    )}
  </Sheet>
);

const PLACES: [string, React.FC][] = [['Bedroom', Bedroom], ['Classroom', Classroom], ['DiningRoom', DiningRoom], ['Office', Office], ['Street', Street], ['ServerRoom', ServerRoom]];

export const PlacesSheet: React.FC = () => (
  <Sheet
    width={3780}
    height={960}
    under={
      // Sky is an HTML layer, not an SVG group, so it sits under the sheet.
      <div style={{position: 'absolute', left: 3240, width: 1080, height: 1920, transform: 'scale(0.4907)', transformOrigin: 'top left'}}>
        <Sky colors={vivid.sky.night} />
      </div>
    }
  >
    <g transform="translate(3240 0)">
      <svg width={530} height={942} viewBox="0 0 1080 1920">
        <g transform={`translate(540 ${FLOOR}) scale(1.3)`}><Person pose="stand" mood="happy" /></g>
        <Label x={540} y={180} size={80}>Sky</Label>
      </svg>
    </g>
    {PLACES.map(([name, Place], i) => (
      <g key={name} transform={`translate(${i * 540} 0)`}>
        <svg width={530} height={942} viewBox="0 0 1080 1920">
          <Place />
          <g transform={`translate(540 ${FLOOR})`}><g transform="scale(1.3)"><Person pose="stand" mood="happy" /></g></g>
          <Label x={540} y={180} size={80}>{name}</Label>
        </svg>
      </g>
    ))}
  </Sheet>
);

const PROPS: [string, React.ReactNode][] = [
  ['Laptop', <Laptop key="a" />],
  ['ChatWindow', <ChatWindow key="b" messages={[{text: 'Ini kamu?'}, {text: 'Bukan!', mine: true}]} />],
  ['DocumentSheet', <DocumentSheet key="c" stamp="PALSU" />],
  ['Database', <Database key="d" />],
  ['Magnifier', <Magnifier key="e" />],
  ['Lock', <Lock key="f" />],
  ['Lock open', <Lock key="g" open />],
  ['BarChart', <BarChart key="h" values={[2, 3, 5, 8]} />],
  ['Plate', <Plate key="i" />],
  ['Spoon', <Spoon key="j" />],
  ['Cup', <Cup key="k" />],
  ['HighChair', <HighChair key="l" />],
];

export const PropsSheet: React.FC = () => (
  <Sheet width={2000} height={2660}>
    {PROPS.map(([name, node], i) => (
      <g key={name}>
        <g transform={`translate(${250 + (i % 4) * 500} ${300 + Math.floor(i / 4) * 620})`}>{node}</g>
        <Label x={250 + (i % 4) * 500} y={610 + Math.floor(i / 4) * 620}>{name}</Label>
      </g>
    ))}
    <g transform="translate(250 2180) scale(0.42)"><Phone screen={['#4a7dff', '#161433']}><circle r={150} fill={fillFor('#ffd166')} /></Phone></g>
    <Label x={250} y={2480}>Phone</Label>
    <g transform="translate(750 2160)"><Shield /></g>
    <Label x={750} y={2480}>Shield</Label>
    <g transform="translate(1250 2160) scale(2)"><Money /></g>
    <Label x={1250} y={2480}>Money</Label>
    <Flow t={0.4} from={[1580, 2220]} to={[1920, 2220]} colour="#e2a13b" arc={160} />
    <Label x={1750} y={2480}>Flow</Label>
    <Title at={-1} x={500} y={2580} color={vivid.yellow}>Title</Title>
    <Pill at={-1} x={1500} y={2580} fill={vivid.mint}>Pill</Pill>
  </Sheet>
);
