import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {CryptoKid, CRYPTO} from '../components/brand/CryptoKid';
import {findPhrase} from '../lib/kinetic-gen';
import {theme} from '../theme';
import narrationJson from '../../public/narration/crypto/narration.json';

const narration = narrationJson as Narration;
const FPS = 30;
const m = CRYPTO;
const PAPER = m.paper;
const INK = m.ink;
const CREAM = m.cream;
const NAVY = m.navy;
const BLUE = m.blue;
const OCHRE = m.ochre;
const VERM = m.vermilion;
const WOOD = m.wood;
const WOOD_DARK = m.woodDark;
const LAMP = m.lamp;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Start (s) of a spoken phrase. Throws, so a script edit can't silently desync the picture. */
const at = (phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  if (i === null) throw new Error(`crypto: phrase not in narration: ${phrase}`);
  return narration.words[i].t0;
};

/** Words that tokenise oddly ("In 1918," → in1918) need a substring lookup. */
const atWord = (match: RegExp) => {
  const w = narration.words.find((x) => match.test(x.w));
  if (!w) throw new Error(`crypto: word not in narration: ${match}`);
  return w.t0;
};

const T = {
  hook: at('Cryptography hides'),
  greek: at('The word is Greek'),
  spartan: at('The Spartans wrapped'),
  rodKey: at("The rod's size"),
  caesar: at('Julius Caesar shifted'),
  shifts25: at('But there are only'),
  enigma: atWord(/1918/),
  settings: at('ten to the twentieth'),
  crack: at('Polish mathematicians cracked'),
  bombe: at("Bletchley Park's"),
  rsa: atWord(/1977/),
  twoKeys: at('RSA used two keys'),
  lock: at('Anyone can lock'),
  public: at('your public key'),
  private: at('your private key'),
  open: at('private key opens'),
  aes: at('Today AES encrypts'),
  bits: at('with keys up to 256'),
  padlock: at('Every time you shop'),
  payoff: at('from a wooden rod'),
};

export const CRYPTO_FRAMES = Math.ceil((narration.duration + 1.6) * FPS);

/** Background per beat — hard cuts. Alternating PAPER / NAVY by era. */
const bgFor = (t: number): string => {
  if (t < T.spartan) return PAPER; // hook + greek
  if (t < T.enigma) return NAVY; // spartan + caesar
  if (t < T.rsa) return PAPER; // enigma + crack
  if (t < T.aes) return NAVY; // rsa + lock
  if (t < T.padlock) return PAPER; // aes
  if (t < T.payoff) return NAVY; // padlock (shop)
  return PAPER; // payoff
};
const dark = (t: number) => bgFor(t) === NAVY;

const Title: React.FC<{from: number; to: number; children: React.ReactNode; size?: number; color?: string; top?: number; shadow?: string}> = ({
  from, to, children, size = 84, color, top = 140, shadow,
}) => {
  const frame = useCurrentFrame();
  if (frame < from * FPS || frame >= to * FPS) return null;
  const s = spring({frame: frame - from * FPS, fps: FPS, config: {damping: 11, stiffness: 180}});
  const c = color ?? (dark(from) ? CREAM : INK);
  const sh = shadow ?? (dark(from) ? 'rgba(0,0,0,0.4)' : CREAM);
  return (
    <div
      style={{
        position: 'absolute', top, left: 40, right: 40, textAlign: 'center',
        fontFamily: theme.fonts.sans, fontWeight: 900, fontSize: size, lineHeight: 1.06,
        color: c, textShadow: `0 7px 0 ${sh}`, transform: `scale(${0.7 + 0.3 * s})`,
      }}
    >
      {children}
    </div>
  );
};

const Key: React.FC<{x: number; y: number; rot?: number; scale?: number; color?: string}> = ({x, y, rot = 0, scale = 1, color = OCHRE}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <circle cx={0} cy={-88} r={44} fill="none" stroke={INK} strokeWidth={14} />
    <circle cx={0} cy={-88} r={30} fill={color} />
    <rect x={-14} y={-44} width={28} height={150} rx={12} fill={color} stroke={INK} strokeWidth={9} />
    <rect x={-14} y={86} width={28} height={18} fill={color} stroke={INK} strokeWidth={7} />
    <rect x={14} y={64} width={32} height={16} fill={color} stroke={INK} strokeWidth={7} />
  </g>
);

const Padlock: React.FC<{x: number; y: number; open?: boolean; scale?: number; body?: string}> = ({x, y, open, scale = 1, body = OCHRE}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path
      d={`M -44 0 v ${open ? -34 : -52} a 44 44 0 0 1 88 0 v ${open ? -16 : 0}`}
      fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round"
    />
    <rect x={-60} y={0} width={120} height={96} rx={18} fill={body} stroke={INK} strokeWidth={10} />
    <circle cx={0} cy={36} r={12} fill={INK} />
    <rect x={-6} y={36} width={12} height={24} rx={5} fill={INK} />
  </g>
);

const LetterRing: React.FC<{cx: number; cy: number; outerR: number; innerR: number; shift: number; highlight?: boolean}> = ({
  cx, cy, outerR, innerR, shift, highlight,
}) => {
  const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const step = 360 / 26;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={outerR + 34} fill="none" stroke={INK} strokeWidth={6} opacity={0.25} />
      <circle r={innerR - 34} fill="none" stroke={INK} strokeWidth={6} opacity={0.25} />
      {AL.split('').map((ch, i) => {
        const a = i * step - 90;
        const x = Math.cos((a * Math.PI) / 180) * outerR;
        const y = Math.sin((a * Math.PI) / 180) * outerR;
        const hl = highlight && i === 0;
        return (
          <text key={'o' + i} x={x} y={y + 16} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={hl ? VERM : INK} opacity={hl ? 1 : 0.55}>
            {ch}
          </text>
        );
      })}
      <g transform={`rotate(${-shift * step})`}>
        {AL.split('').map((ch, i) => {
          const a = i * step - 90;
          const x = Math.cos((a * Math.PI) / 180) * innerR;
          const y = Math.sin((a * Math.PI) / 180) * innerR;
          const hl = highlight && i === 0;
          return (
            <text key={'i' + i} x={x} y={y + 16} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={hl ? OCHRE : INK} opacity={hl ? 1 : 0.7}>
              {ch}
            </text>
          );
        })}
      </g>
    </g>
  );
};

const Rotors: React.FC<{adv: number}> = ({adv}) => {
  const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return (
    <g>
      <rect x={-210} y={-160} width={420} height={64} rx={14} fill={INK} />
      <text y={-96} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={48} fill={LAMP}>D</text>
      {[0, 1, 2].map((i) => {
        const wx = -120 + i * 120;
        const rot = AL[(Math.round(adv * (i + 1) * 7) % 26 + 26) % 26];
        return (
          <g key={i} transform={`translate(${wx} 60)`}>
            <circle r={90} fill={i % 2 ? NAVY : WOOD_DARK} stroke={INK} strokeWidth={9} />
            <line x1={0} y1={-90} x2={0} y2={90} stroke={INK} strokeWidth={6} opacity={0.4} />
            <line x1={-90} y1={0} x2={90} y2={0} stroke={INK} strokeWidth={6} opacity={0.4} />
            <rect x={-34} y={-50} width={68} height={100} rx={12} fill={CREAM} stroke={INK} strokeWidth={7} />
            <text y={10} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={52} fill={INK}>{rot}</text>
          </g>
        );
      })}
    </g>
  );
};

const letter = (shift: number) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[(shift + 26) % 26];

export const Crypto: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = (a: number, b: number, easing = Easing.inOut(Easing.cubic)) =>
    interpolate(t, [a, b], [0, 1], {...clamp, easing});
  const bounce = (a: number) => spring({frame: frame - a * fps, fps, config: {damping: 9, stiffness: 140}});
  const inBeat = (from: number, to: number) => t >= from && t < to;
  const blink = frame % 70 < 4;

  // caesar inner ring shift: 0 → 3 → 25 (the "A→D" then "25 to try")
  let shift = 0;
  if (inBeat(T.caesar, T.enigma)) {
    if (t < T.shifts25) shift = interpolate(t, [T.caesar + 0.3, T.caesar + 1.0], [0, 3], {...clamp, easing: Easing.out(Easing.cubic)});
    else shift = 3 + interpolate(t, [T.shifts25 + 0.4, T.shifts25 + 1.4], [0, 25], {...clamp, easing: Easing.inOut(Easing.cubic)});
  }

  const enigmaAdv = interpolate(t, [T.enigma, T.crack], [0, 5], clamp);
  const padOpen = t >= T.open + 0.4;
  const publicIn = t >= T.public;
  const privateIn = t >= T.private;

  const kidY = 1120;

  return (
    <AbsoluteFill style={{backgroundColor: bgFor(t)}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* ---- BEAT 1: hook — hides a message ---- */}
        {inBeat(T.hook, T.greek) ? (
          <g>
            <g transform={`translate(540 620) scale(${bounce(T.hook + 0.5)})`}>
              <rect x={-330} y={-130} width={660} height={260} rx={26} fill={CREAM} stroke={INK} strokeWidth={10} />
              <text y={10} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={92} fill={INK} letterSpacing={8}>XKQJ#9</text>
              <text y={80} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={30} fill={INK} opacity={0.6}>scrambled</text>
            </g>
            <g transform={`translate(820 620) rotate(${interpolate(t, [T.hook, T.hook + 0.8], [0, 30], clamp)}) scale(${bounce(T.hook + 0.4)})`}>
              <Key x={0} y={0} />
            </g>
            <g transform={`translate(540 ${kidY}) scale(${bounce(T.hook + 0.1)})`}>
              <CryptoKid blink={blink} showKey point={0} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 2: Greek — hidden writing ---- */}
        {inBeat(T.greek, T.spartan) ? (
          <g>
            <g transform={`translate(540 640) scale(${bounce(T.greek)})`}>
              <rect x={-360} y={-160} width={720} height={320} rx={26} fill={NAVY} stroke={INK} strokeWidth={10} />
              <text y={-60} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={52} fill={OCHRE}>κρυπτός</text>
              <text y={0} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={34} fill={CREAM} opacity={0.8}>hidden</text>
              <text y={70} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={52} fill={OCHRE}>γράφειν</text>
              <text y={130} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={34} fill={CREAM} opacity={0.8}>to write</text>
            </g>
            <g transform={`translate(540 ${kidY})`}>
              <CryptoKid blink={blink} showKey happy />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 3: Spartan scytale ---- */}
        {inBeat(T.spartan, T.caesar) ? (
          <g>
            <g transform={`translate(420 700) scale(${bounce(T.spartan)})`}>
              <rect x={-60} y={-300} width={120} height={600} rx={40} fill={WOOD} stroke={INK} strokeWidth={10} />
              <line x1={-20} y1={-280} x2={-20} y2={280} stroke={WOOD_DARK} strokeWidth={8} opacity={0.6} />
              <line x1={20} y1={-280} x2={20} y2={280} stroke={WOOD_DARK} strokeWidth={8} opacity={0.6} />
              <g transform={`rotate(${interpolate(t, [T.spartan, T.rodKey], [0, 12], clamp)})`}>
                <path d="M -60 -280 L 60 -160 L -60 -40 L 60 80 L -60 200 L 60 280 L -60 280 L -60 -280 Z" fill={m.leather} stroke={INK} strokeWidth={8} />
              </g>
              {['M', 'E', 'E', 'T', 'A', 'T', 'D', 'A', 'W', 'N'].map((ch, i) => (
                <text key={i} x={0} y={-240 + i * 52} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={38} fill={INK} opacity={i < 4 ? 1 : 0.9}>{ch}</text>
              ))}
            </g>
            <g opacity={p(T.rodKey, T.rodKey + 0.5)}>
              <line x1={240} y1={1000} x2={600} y2={1000} stroke={VERM} strokeWidth={8} />
              <path d="M 240 1000 l 18 -14 M 240 1000 l 18 14 M 600 1000 l -18 -14 M 600 1000 l -18 14" fill="none" stroke={VERM} strokeWidth={8} strokeLinecap="round" />
              <text x={420} y={1060} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={34} fill={CREAM}>the size was the key</text>
            </g>
            <g transform={`translate(540 ${kidY}) scale(0.8)`}>
              <CryptoKid blink={blink} showKey />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 4: Caesar shift ---- */}
        {inBeat(T.caesar, T.enigma) ? (
          <g>
            <g transform={`translate(540 780) scale(${bounce(T.caesar)})`}>
              <LetterRing cx={0} cy={0} outerR={250} innerR={160} shift={shift} highlight />
              <text x={0} y={-6} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={88} fill={CREAM}>
                A→{letter(Math.round(shift))}
              </text>
              <text x={0} y={70} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={34} fill={CREAM} opacity={0.7}>shift {Math.round(shift)} places</text>
            </g>
            <g opacity={p(T.shifts25, T.shifts25 + 0.5)}>
              <rect x={660} y={1080} width={340} height={110} rx={22} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text x={830} y={1140} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={54} fill={VERM}>25</text>
              <text x={830} y={1175} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={28} fill={INK}>to try</text>
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 5: Enigma ---- */}
        {inBeat(T.enigma, T.crack) ? (
          <g>
            <g transform={`translate(540 760) scale(${bounce(T.enigma)})`}>
              <rect x={-260} y={-200} width={520} height={480} rx={30} fill={INK} />
              <rect x={-240} y={-180} width={480} height={440} rx={22} fill={WOOD} opacity={0.9} />
              <Rotors adv={enigmaAdv} />
              <g transform="translate(0 190)">
                {Array.from({length: 8}).map((_, i) => (
                  <circle key={i} cx={-180 + i * 52} cy={0} r={16} fill={CREAM} stroke={INK} strokeWidth={5} />
                ))}
              </g>
            </g>
            <g opacity={p(T.settings, T.settings + 0.5)}>
              <rect x={380} y={1100} width={320} height={130} rx={24} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text x={540} y={1155} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={60} fill={INK}>10<tspan dy={-22} fontSize={36}>20</tspan></text>
              <text x={540} y={1205} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={30} fill={INK}>settings</text>
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 6: cracked at Bletchley Park ---- */}
        {inBeat(T.crack, T.rsa) ? (
          <g>
            <g transform={`translate(540 720) scale(${bounce(T.crack)})`}>
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${-150 + i * 150} 0) rotate(${interpolate(t, [T.crack, T.bombe], [0, 360], clamp) * (i + 1) / 3})`}>
                  <circle r={80} fill={i % 2 ? BLUE : WOOD_DARK} stroke={INK} strokeWidth={9} />
                  <line x1={0} y1={-80} x2={0} y2={80} stroke={CREAM} strokeWidth={7} opacity={0.5} />
                  <line x1={-80} y1={0} x2={80} y2={0} stroke={CREAM} strokeWidth={7} opacity={0.5} />
                </g>
              ))}
              <path d="M -260 -180 L -40 -20 L -120 40 L 80 150 L -20 190 L 260 60" fill="none" stroke={VERM} strokeWidth={14} strokeLinecap="round" opacity={p(T.bombe, T.bombe + 0.4)} />
            </g>
            <g opacity={p(T.bombe, T.bombe + 0.4)}>
              <rect x={660} y={1060} width={360} height={140} rx={22} fill={INK} />
              <text x={840} y={1115} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={OCHRE}>BLETCHLEY</text>
              <text x={840} y={1160} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={CREAM}>PARK · 1940</text>
            </g>
            <g transform={`translate(540 ${kidY + 120}) scale(0.7)`}>
              <CryptoKid blink={blink} showKey surprised />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 7: RSA — two keys ---- */}
        {inBeat(T.rsa, T.lock) ? (
          <g>
            <g transform={`translate(540 720) scale(${bounce(T.twoKeys)})`}>
              <rect x={-330} y={-150} width={660} height={300} rx={26} fill={CREAM} stroke={INK} strokeWidth={10} />
              <text x={0} y={-90} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={52} fill={INK}>TWO KEYS</text>
              <Key x={-160} y={40} color={BLUE} scale={0.9} rot={-12} />
              <Key x={160} y={40} scale={0.9} rot={12} />
            </g>
            <g transform={`translate(540 ${kidY + 160}) scale(0.7)`}>
              <CryptoKid blink={blink} showKey happy />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 8: public locks, private opens ---- */}
        {inBeat(T.lock, T.aes) ? (
          <g>
            <g opacity={publicIn ? 1 : 0} transform={`translate(300 560) scale(${bounce(T.public)})`}>
              <Key x={0} y={0} color={BLUE} scale={0.8} />
              <rect x={-170} y={100} width={340} height={70} rx={16} fill={BLUE} />
              <text x={0} y={145} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={CREAM}>PUBLIC</text>
            </g>
            <g opacity={privateIn ? 1 : 0} transform={`translate(780 560) scale(${bounce(T.private)})`}>
              <Key x={0} y={0} scale={0.8} />
              <rect x={-170} y={100} width={340} height={70} rx={16} fill={OCHRE} />
              <text x={0} y={145} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={INK}>PRIVATE</text>
            </g>
            <g transform={`translate(540 880)`}>
              <Padlock x={0} y={0} open={padOpen} scale={1.5} body={OCHRE} />
              <rect x={-220} y={180} width={440} height={130} rx={20} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text x={0} y={250} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={56} fill={INK}>
                {padOpen ? 'HELLO' : 'XKQJ#9'}
              </text>
            </g>
            <g transform={`translate(540 ${kidY + 260}) scale(0.5)`}>
              <CryptoKid blink={blink} showKey happy={padOpen} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 9: AES 128-bit blocks ---- */}
        {inBeat(T.aes, T.padlock) ? (
          <g>
            <g transform={`translate(540 700) scale(${bounce(T.aes)})`}>
              <rect x={-330} y={-140} width={660} height={280} rx={24} fill={CREAM} stroke={INK} strokeWidth={10} />
              {Array.from({length: 4}).map((_, r) =>
                Array.from({length: 8}).map((_, c) => (
                  <rect
                    key={`${r}-${c}`}
                    x={-300 + c * 78}
                    y={-110 + r * 68}
                    width={66}
                    height={56}
                    rx={10}
                    fill={(r + c) % 2 ? BLUE : NAVY}
                    opacity={interpolate(((r * 8 + c) % 7), [0, 6], [0.35, 1], clamp)}
                    stroke={INK}
                    strokeWidth={4}
                  />
                ))
              )}
              <text x={0} y={190} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={INK}>128-bit block</text>
            </g>
            <g opacity={p(T.bits, T.bits + 0.5)}>
              <rect x={380} y={1050} width={320} height={130} rx={24} fill={INK} />
              <text x={540} y={1108} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={64} fill={OCHRE}>256</text>
              <text x={540} y={1155} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={30} fill={CREAM}>bit keys</text>
            </g>
            <g transform={`translate(540 ${kidY + 220}) scale(0.5)`}>
              <CryptoKid blink={blink} showKey happy />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 10: padlock in the browser (shop) ---- */}
        {inBeat(T.padlock, T.payoff) ? (
          <g>
            <g transform={`translate(540 560) scale(${bounce(T.padlock)})`}>
              <rect x={-440} y={-70} width={880} height={140} rx={70} fill={CREAM} stroke={INK} strokeWidth={10} />
              <Padlock x={-350} y={0} scale={0.55} open={false} body={OCHRE} />
              <text x={-270} y={14} fontFamily={theme.fonts.sans} fontWeight={900} fontSize={54} fill={INK}>https://shop.example</text>
            </g>
            <g transform={`translate(540 ${kidY + 120}) scale(0.7)`}>
              <CryptoKid blink={blink} showKey happy />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 11: payoff — from rod to padlock ---- */}
        {inBeat(T.payoff, 99) ? (
          <g>
            <g opacity={p(T.payoff + 0.3, T.payoff + 0.9)}>
              <line x1={120} y1={920} x2={960} y2={920} stroke={INK} strokeWidth={8} />
              {([
                {x: 180, label: 'rod'},
                {x: 380, label: 'A→D'},
                {x: 560, label: 'Enigma'},
                {x: 740, label: 'RSA'},
                {x: 920, label: 'AES'},
              ] as Array<{x: number; label: string}>).map((s) => {
                const icon: React.ReactNode = (() => {
                  switch (s.label) {
                    case 'rod':
                      return <rect x={s.x - 30} y={870} width={60} height={100} rx={20} fill={WOOD} stroke={INK} strokeWidth={7} />;
                    case 'A→D':
                      return <text x={s.x} y={935} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={INK}>A→D</text>;
                    case 'Enigma':
                      return (
                        <>
                          <circle cx={s.x} cy={920} r={34} fill={WOOD_DARK} stroke={INK} strokeWidth={7} />
                          <line x1={s.x} y1={886} x2={s.x} y2={954} stroke={INK} strokeWidth={5} />
                        </>
                      );
                    case 'RSA':
                      return (
                        <>
                          <circle cx={s.x - 14} cy={920} r={22} fill="none" stroke={INK} strokeWidth={8} />
                          <rect x={s.x - 6} y={890} width={14} height={44} fill={OCHRE} stroke={INK} strokeWidth={5} />
                        </>
                      );
                    default:
                      return <Padlock x={s.x} y={920} scale={0.5} open={false} />;
                  }
                })();
                return (
                  <g key={s.label}>
                    {icon}
                    <text x={s.x} y={1000} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={30} fill={INK}>{s.label}</text>
                  </g>
                );
              })}
            </g>
            <g transform={`translate(540 ${kidY + 160}) scale(0.55)`}>
              <CryptoKid blink={blink} showKey happy />
            </g>
          </g>
        ) : null}
      </svg>

      {/* ---------- beat titles ---------- */}
      <Title from={T.hook} to={T.greek} size={78}>HIDE THE MESSAGE</Title>
      <Title from={T.greek} to={T.spartan} size={72}>GREEK FOR “HIDDEN<br />WRITING”</Title>
      <Title from={T.spartan} to={T.caesar} size={72}>SPARTA · THE<br />SCYTALE</Title>
      <Title from={T.caesar} to={T.enigma} size={72}>CAESAR<br />SHIFT</Title>
      <Title from={T.enigma} to={T.crack} size={72}>ENIGMA · 1918</Title>
      <Title from={T.crack} to={T.rsa} size={72}>BLETCHLEY<br />PARK</Title>
      <Title from={T.rsa} to={T.lock} size={72}>RSA · 1977<br />TWO KEYS</Title>
      <Title from={T.lock} to={T.aes} size={72}>PUBLIC<br />&amp; PRIVATE</Title>
      <Title from={T.aes} to={T.padlock} size={72}>AES · TODAY</Title>
      <Title from={T.padlock} to={T.payoff} size={72}>THE PADLOCK<br />IN YOUR BROWSER</Title>
      <Title from={T.payoff} to={99} size={72}>FROM ROD TO<br />PADLOCK</Title>

      {narration.audio ? <Audio src={staticFile(narration.audio)} /> : null}
      <SfxCue at={Math.round(T.hook * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.greek * FPS)} name="ding" volume={0.45} />
      <SfxCue at={Math.round(T.spartan * FPS)} name="whoosh" volume={0.4} />
      <SfxCue at={Math.round(T.caesar * FPS)} name="tick" volume={0.4} />
      <SfxCue at={Math.round(T.enigma * FPS)} name="bass-hit" volume={0.5} />
      <SfxCue at={Math.round(T.crack * FPS)} name="bass-hit" volume={0.45} />
      <SfxCue at={Math.round(T.rsa * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.lock * FPS)} name="shimmer" volume={0.35} />
      <SfxCue at={Math.round(T.aes * FPS)} name="tick" volume={0.4} />
      <SfxCue at={Math.round(T.padlock * FPS)} name="pop" volume={0.45} />
      <SfxCue at={Math.round(T.payoff * FPS)} name="riser" volume={0.4} />

      <KaraokeCaption words={narration.words} bottom={230} textSize={56} highlightColor={OCHRE} baseColor={CREAM} textShadow="0 4px 0 #16283a, 0 0 18px rgba(0,0,0,0.55)" />
    </AbsoluteFill>
  );
};

export default Crypto;
