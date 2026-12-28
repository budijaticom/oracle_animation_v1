import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {CAT, TabbyCat} from '../components/brand/TabbyCat';
import {findPhrase} from '../lib/kinetic-gen';
import {theme} from '../theme';
import narrationJson from '../../public/narration/kucingputar/narration.json';

const narration = narrationJson as Narration;
const FPS = 30;
const CREAM = '#fff4de';
const YELLOW = '#ffd23f';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Start (s) of a spoken phrase. Throws, so a script edit can't silently desync the picture. */
const at = (phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  if (i === null) throw new Error(`kucing-putar: phrase not in narration: ${phrase}`);
  return narration.words[i].t0;
};

const T = {
  land: at('mendaratnya'),
  push: at('Padahal'),
  trick: at('Triknya'),
  tuck1: at('Pertama'),
  turn1: at('Depan muter'),
  swap: at('Lalu dibalik'),
  tuck2: at('Depan diluruskan'),
  turn2: at('Sekarang giliran'),
  done: at('Selesai'),
  care: at('Tapi kucing'),
  guess: at('Sekarang tebak'),
  asked: at('masih bisa muter?'),
  answer: at('Bisa. Yang'),
  ask: at('Tadi'),
};

export const PUTAR_FRAMES = Math.ceil((narration.duration + 1) * FPS);

/** Sky with buildings rushing past: `fall` is the distance fallen in px. */
const Sky: React.FC<{fall: number; lines: number}> = ({fall, lines}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}>
    <rect width={1080} height={1920} fill="#24506b" />
    {Array.from({length: 14}).map((_, i) => {
      const y = ((((i * 330 - fall * 0.45) % 2310) + 2310) % 2310) - 200;
      const x = i % 2 ? 930 : 10;
      return (
        <g key={i} opacity={0.5}>
          <rect x={x} y={y} width={140} height={190} rx={14} fill="#16374c" />
          <rect x={x + 22} y={y + 26} width={96} height={130} rx={8} fill={i % 3 ? '#3d7390' : '#f4c95d'} />
        </g>
      );
    })}
    {Array.from({length: 16}).map((_, i) => {
      const y = ((((i * 197 - fall * 1.6) % 2200) + 2200) % 2200) - 150;
      return <line key={i} x1={190 + ((i * 263) % 700)} x2={190 + ((i * 263) % 700)} y1={y} y2={y + 130} stroke={CREAM} strokeWidth={7} strokeLinecap="round" opacity={0.28 * lines} />;
    })}
  </svg>
);

const Title: React.FC<{from: number; to: number; children: React.ReactNode; size?: number; color?: string; top?: number}> = ({from, to, children, size = 100, color = CREAM, top = 170}) => {
  const frame = useCurrentFrame();
  if (frame < from * FPS || frame >= to * FPS) return null;
  const s = spring({frame: frame - from * FPS, fps: FPS, config: {damping: 11, stiffness: 180}});
  return (
    <div style={{position: 'absolute', top, left: 60, right: 60, textAlign: 'center', fontFamily: theme.fonts.sans, fontWeight: 900, fontSize: size, lineHeight: 1.05, color, textShadow: `0 8px 0 ${CAT.line}`, transform: `scale(${0.7 + 0.3 * s})`}}>
      {children}
    </div>
  );
};

/** Curved arrow showing which way a half turns. */
const Spin: React.FC<{dir: 1 | -1; big: boolean; opacity: number}> = ({dir, big, opacity}) => (
  <g opacity={opacity} transform={`scale(${dir} 1)`} stroke={YELLOW} strokeWidth={big ? 26 : 12} fill="none" strokeLinecap="round">
    <path d={big ? 'M 250 -230 A 340 340 0 0 0 -250 -230' : 'M 90 -330 A 340 340 0 0 0 -90 -330'} />
    <path d={big ? 'M -250 -230 l 5 -70 M -250 -230 l 68 -10' : 'M -90 -330 l 28 -38 M -90 -330 l 42 20'} />
  </g>
);

export const KucingPutar: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  /** 0→1 eased progress between two times (seconds). */
  const p = (a: number, b: number, easing = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...clamp, easing});
  const bounce = (a: number) => spring({frame: frame - a * fps, fps, config: {damping: 9, stiffness: 140}});
  const blink = frame % 70 < 4;

  // falling stops when the cat lands, then starts again for the hook replay
  const fall = Math.min(t, T.done) * 900;
  const split = p(T.trick, T.trick + 0.5) - p(T.done - 0.3, T.done + 0.1);
  const turn1 = p(T.turn1, T.turn1 + 1.3);
  const turn2 = p(T.turn2, T.turn2 + 1.1);
  // head-on roll of each half: one turns far while the other shifts a little the opposite way
  const frontAngle = 180 - 195 * turn1 + 15 * turn2;
  const rearAngle = 180 + 15 * turn1 - 195 * turn2;
  const frontLegs = 1 - 0.95 * p(T.tuck1, T.tuck1 + 0.6) + 0.95 * p(T.tuck2, T.tuck2 + 0.5);
  const rearLegs = 0.6 + 0.4 * p(T.tuck1, T.tuck1 + 0.6) - 0.95 * p(T.tuck2 + 0.6, T.tuck2 + 1.1);

  const landed = t >= T.done;
  const quiz = t >= T.guess;
  const drop = bounce(T.done);
  const answered = p(T.answer, T.answer + 0.9);
  const count = Math.ceil(T.answer - t);
  const bob = Math.sin(t * 5) * 14;

  return (
    <AbsoluteFill style={{backgroundColor: '#24506b'}}>
      <Sky fall={fall} lines={landed ? 0 : 1} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* whole cat falling */}
        {split < 1 && !landed ? (
          <g transform={`translate(540 ${900 + bob}) scale(${1.5 * (1 - split)}) rotate(${180 + Math.sin(t * 3) * 7})`}>
            <TabbyCat legs={0.8 + 0.2 * Math.sin(t * 9)} sway={Math.sin(t * 6) * 16} blink={blink} scared />
          </g>
        ) : null}
        {/* the two halves */}
        {split > 0 ? (
          <g opacity={split}>
            {([['DEPAN', 650, 'front', frontAngle, frontLegs, turn1, turn2], ['BELAKANG', 1210, 'rear', rearAngle, rearLegs, turn2, turn1]] as const).map(([label, y, part, angle, legs, mine, other]) => {
              const big = mine > 0 && mine < 1;
              const small = other > 0 && other < 1;
              return (
                <g key={label} transform={`translate(540 ${y})`}>
                  <circle r={255} fill="#1b4159" stroke={CREAM} strokeWidth={big ? 14 : 5} />
                  <g transform={`scale(0.82) rotate(${angle})`}>
                    <TabbyCat part={part} legs={legs} sway={Math.sin(t * 4) * 8} blink={blink} />
                  </g>
                  <Spin dir={1} big opacity={big ? 1 : 0} />
                  <Spin dir={-1} big={false} opacity={small ? 1 : 0} />
                  <text x={-500} y={15} fill={YELLOW} fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40}>{label}</text>
                </g>
              );
            })}
          </g>
        ) : null}
        {/* landing */}
        {landed && !quiz ? (
          <g>
            <rect y={1240} width={1080} height={680} fill="#e9b872" />
            <rect y={1240} width={1080} height={22} fill={CAT.line} />
            <g transform={`translate(540 ${interpolate(drop, [0, 1], [500, 945])}) scale(${1.2 * (1 + 0.12 * Math.sin(Math.min(1, (t - T.done) / 0.5) * Math.PI))} 1.2)`}>
              <TabbyCat legs={0.55} hindLegs={0.3} sway={Math.sin(t * 3) * 10} blink={blink} />
            </g>
          </g>
        ) : null}
        {/* guess, then answer: a tailless cat rolls upright */}
        {quiz ? (
          <g transform={`translate(540 ${820 + (answered < 1 ? bob : 0)}) scale(1.15) rotate(${180 - 180 * answered})`}>
            <TabbyCat tail={false} legs={0.85} blink={blink} scared={answered < 1} />
          </g>
        ) : null}
        {quiz && t >= T.asked && t < T.ask ? (
          <g fontFamily={theme.fonts.sans} fontWeight={900} fontSize={70} textAnchor="middle">
            {(['BISA', 'NGGAK'] as const).map((label, i) => {
              const right = i === 0 && t >= T.answer;
              const wrong = i === 1 && t >= T.answer;
              return (
                <g key={label} transform={`translate(${300 + i * 480} 1290) scale(${right ? 1 + 0.12 * bounce(T.answer) : 1})`} opacity={wrong ? 0.3 : 1}>
                  <rect x={-200} y={-75} width={400} height={150} rx={40} fill={right ? '#4caf6a' : CREAM} stroke={CAT.line} strokeWidth={10} />
                  <text y={25} fill={right ? CREAM : CAT.line}>{label}</text>
                </g>
              );
            })}
          </g>
        ) : null}
      </svg>

      <Title from={0} to={T.land}>KEBALIK!</Title>
      <Title from={T.land} to={T.push}>…tapi mendarat<br />pakai KAKI?</Title>
      <Title from={T.push} to={T.trick} size={92}>Nggak ada<br />pijakan.</Title>
      <Title from={T.trick} to={T.tuck1}>2 BAGIAN</Title>
      <Title from={T.tuck1} to={T.swap} size={84}>1. Depan muter</Title>
      <Title from={T.swap} to={T.done} size={84}>2. Gantian belakang</Title>
      <Title from={T.done} to={T.care} size={150} color={YELLOW}>HUP!</Title>
      <Title from={T.care} to={T.guess} size={88}>Tutup jendela.<br />Kucing bisa cedera.</Title>
      <Title from={T.guess} to={T.answer}>Tanpa ekor,<br />masih bisa?</Title>
      <Title from={T.answer} to={T.ask} size={150} color={YELLOW}>BISA!</Title>
      <Title from={T.ask} to={99} size={90}>Tebakanmu<br />benar nggak?</Title>
      {quiz && t >= T.asked + 0.6 && count >= 1 && count <= 3 ? (
        <Title key={count} from={T.answer - count} to={T.answer - count + 1} size={130} color={YELLOW} top={1400}>{count}</Title>
      ) : null}

      {narration.audio ? <Audio src={staticFile(narration.audio)} /> : null}
      {[T.trick, T.turn1, T.turn2].map((s) => <SfxCue key={s} at={Math.round(s * FPS)} name="whoosh" volume={0.45} />)}
      <SfxCue at={Math.round(T.done * FPS)} name="bass-hit" volume={0.5} />
      {[3, 2, 1].map((n) => <SfxCue key={n} at={Math.round((T.answer - n) * FPS)} name="tick" volume={0.5} />)}
      <SfxCue at={Math.round(T.answer * FPS)} name="ding" volume={0.5} />

      {/* no captions while the countdown owns the lower screen */}
      <KaraokeCaption words={narration.words} bottom={230} textSize={60} highlightColor={YELLOW} baseColor="#ffffff" textShadow="0 4px 0 #2a1a12, 0 0 18px rgba(0,0,0,0.7)" hidden={t > T.asked + 0.8 && t < T.answer} />
    </AbsoluteFill>
  );
};
