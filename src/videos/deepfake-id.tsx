import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import {cameraAt, type CameraKey} from '../components/primitives/Camera';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {Transition, type TransitionKind} from '../components/primitives/Transition';
import {HelperRobot} from '../components/brand/HelperRobot';
import {StudentKid} from '../components/brand/StudentKid';
import {findPhrase} from '../lib/kinetic-gen';
import {theme} from '../theme';
import narrationJson from '../../public/narration/deepfake-id/narration.json';

const narration = narrationJson as Narration;
const FPS = 30;

/**
 * Deepfake (Bahasa Indonesia). "Flat editorial infographic" reference: a
 * believable-but-fake face on warm paper, one coral-red accent for everything
 * untrue, teal for the machine side. Same palette family as NeuralNetworkId
 * (NeuronKid) so the Indonesian explainer series reads together, but the
 * carrying object here is a FACE, not a neuron.
 */
const DF = {
  ink: '#2b2320',
  paper: '#f2ecdc',
  mint: '#e2ece4', // cool alternate background
  cream: '#faf6ea',
  grey: '#8f8574',
  red: '#d94a2b', // accent: the "unreal" side — fake face, warning, risk
  redDark: '#b23a20',
  teal: '#3b7d84', // the AI / machine side
  tealDark: '#2a5b61',
  skin: '#f0c49a',
  skinShade: '#d9a878',
  hair: '#4a3626',
};

const m = DF;
const INK = m.ink;
const PAPER = m.paper;
const MINT = m.mint;
const CREAM = m.cream;
const GREY = m.grey;
const RED = m.red;
const TEAL = m.teal;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Start (s) of a spoken phrase. Throws so a script edit can't silently desync the picture. */
const at = (phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  if (i === null) throw new Error(`deepfake-id: phrase not in narration: ${phrase}`);
  return narration.words[i].t0;
};

const T = {
  hook: at('Bayangkan'), // first "Bayangkan" — the believable face
  tapi: at('Tapi'), // "Tapi wajahnya... suaranya... bibirnya..."
  never: at('tidak pernah'), // "tapi dia tidak pernah mengucapkan kata itu"
  name: at('Inilah'), // "Inilah yang disebut deep fake"
  how: at('Dengan'), // "Dengan bantuan artificial intelligence..."
  goodUse: at('Teknologi'), // "Teknologi ini memang bisa digunakan..."
  danger: at('Namun'), // "Namun, ada sisi berbahayanya"
  imagine: at('Bayangkan jika'), // "Bayangkan jika wajah atau suara..." — unique phrase, not the first "Bayangkan"
  protect: at('Lalu'), // "Lalu bagaimana cara melindungi diri?"
  verify: at('Periksa'), // "Periksa sumbernya..."
  payoff: at('Karena'), // "Karena di era AI..."
  final: at('Jadilah'), // "Jadilah pengguna teknologi yang cerdas"
};

/** Beat boundaries — the picture changes here. */
const BEAT = [
  {at: T.hook, label: 'hook', kind: null as TransitionKind | null},
  {at: T.name, label: 'name', kind: 'zoom' as TransitionKind},
  {at: T.how, label: 'how', kind: null},
  {at: T.goodUse, label: 'good', kind: null},
  {at: T.danger, label: 'danger', kind: 'whip-left' as TransitionKind},
  {at: T.imagine, label: 'imagine', kind: null},
  {at: T.protect, label: 'protect', kind: 'iris' as TransitionKind},
  {at: T.verify, label: 'verify', kind: null},
  {at: T.payoff, label: 'payoff', kind: 'zoom' as TransitionKind},
];
const beatEnd = (i: number) => (i + 1 < BEAT.length ? BEAT[i + 1].at : 99);

export const DEEPFAKE_FRAMES = Math.ceil((narration.duration + 1.6) * FPS);

/** Background per beat — hard cuts, alternating warm paper and cool mint. */
const bgFor = (t: number): string => {
  if (t < T.name) return PAPER;
  if (t < T.how) return MINT;
  if (t < T.goodUse) return PAPER;
  if (t < T.danger) return MINT;
  if (t < T.imagine) return PAPER;
  if (t < T.protect) return MINT;
  if (t < T.verify) return PAPER;
  if (t < T.payoff) return MINT;
  return PAPER;
};

/** Beat titles. */
const titleFor = (t: number): string => {
  if (t < T.name) return 'WAJAH YANG\nTAK PERNAH ADA';
  if (t < T.how) return 'APA ITU\nDEEP FAKE?';
  if (t < T.goodUse) return 'DIBUAT\nOLEH AI';
  if (t < T.danger) return 'SISI YANG\nMANIS';
  if (t < T.imagine) return 'SISI YANG\nBERBAHAYA';
  if (t < T.protect) return 'BAYANGKAN';
  if (t < T.verify) return 'LINDUNGI\nDIRI';
  if (t < T.payoff) return 'CEK\nSUMBERNYA';
  return 'MELIHAT\n≠ PERCAYA';
};

// ---------- brand pieces ----------

/** A rounded phone/tablet screen frame — the "video" being watched. */
const Screen: React.FC<{w: number; h: number; children: React.ReactNode}> = ({w, h, children}) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill={CREAM} stroke={INK} strokeWidth={11} />
    <rect x={-w / 2 + 22} y={-h / 2 + 22} width={w - 44} height={h - 44} rx={20} fill={PAPER} stroke={INK} strokeWidth={5} opacity={0.5} />
    {children}
  </g>
);

/**
 * A believable-but-fake face inside a screen. `mouthOpen` (0–1) drives a
 * speaking mouth; the coral "unreal" markers are always on (every face in
 * this video is a deepfake). `glitch` (0–1) splits it into slabs for the
 * "never said a word" reveal.
 */
const FakeFace: React.FC<{mouthOpen?: number; glitch?: number; scale?: number}> = ({mouthOpen = 0, glitch = 0, scale = 1}) => (
  <g transform={`scale(${scale})`}>
    {/* shoulders */}
    <path d="M -150 150 q 0 -90 150 -90 q 150 0 150 90 Z" fill={TEAL} stroke={INK} strokeWidth={9} />
    {/* head */}
    <ellipse cy={-40} rx={118} ry={126} fill={DF.skin} stroke={INK} strokeWidth={9} />
    {/* hair */}
    <path d="M -118 -60 q 10 -110 118 -116 q 108 6 118 116 q -40 -60 -118 -62 q -78 2 -118 62 Z" fill={DF.hair} stroke={INK} strokeWidth={8} />
    {/* eyes */}
    {[-46, 46].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={-46} rx={20} ry={24} fill="#fff" stroke={INK} strokeWidth={6} />
        <circle cx={x} cy={-42} r={11} fill={INK} />
      </g>
    ))}
    {/* mouth — a speaking open mouth, ry scales with mouthOpen */}
    <ellipse cy={38} rx={30} ry={14 + 14 * mouthOpen} fill={INK} stroke={INK} strokeWidth={6} />
    {/* coral "unreal" markers — always on */}
    <circle cx={-46} cy={-46} r={34} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="8 8" opacity={0.8} />
    <circle cx={46} cy={-46} r={34} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="8 8" opacity={0.8} />
    <path d="M -150 60 h 300" stroke={RED} strokeWidth={6} strokeDasharray="12 10" opacity={0.7} />
    {glitch > 0 ? (
      <g opacity={glitch}>
        <rect x={-150} y={-120} width={300} height={40} fill={RED} opacity={0.35} />
        <rect x={-150} y={-40} width={300} height={40} fill={TEAL} opacity={0.35} />
        <rect x={-150} y={40} width={300} height={40} fill={RED} opacity={0.35} />
      </g>
    ) : null}
  </g>
);

/** The GAN loop: generator makes a face, discriminator judges, loop improves it. */
const GanLoop: React.FC<{lit: number; scale?: number}> = ({lit, scale = 1}) => {
  const gLit = Math.max(0, Math.min(1, lit * 2));
  const dLit = Math.max(0, Math.min(1, lit * 2 - 1));
  return (
    <g transform={`scale(${scale})`}>
      {/* generator */}
      <g opacity={0.25 + 0.75 * gLit}>
        <rect x={-330} y={-130} width={240} height={190} rx={24} fill={TEAL} stroke={INK} strokeWidth={9} />
        <circle cx={-210} cy={-70} r={30} fill={CREAM} stroke={INK} strokeWidth={7} />
        <path d="M -250 10 q 40 30 80 0" fill="none" stroke={CREAM} strokeWidth={9} strokeLinecap="round" />
        <text x={-210} y={100} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={26} fill={INK}>GENERATOR</text>
      </g>
      {/* discriminator */}
      <g opacity={0.25 + 0.75 * dLit}>
        <rect x={90} y={-130} width={240} height={190} rx={24} fill={INK} stroke={INK} strokeWidth={9} />
        <circle cx={170} cy={-55} r={18} fill={CREAM} />
        <circle cx={250} cy={-55} r={18} fill={CREAM} />
        <path d="M 160 20 q 50 34 100 0" fill="none" stroke={CREAM} strokeWidth={9} strokeLinecap="round" />
        <text x={210} y={100} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={26} fill={INK}>DISCRIMINATOR</text>
      </g>
      {/* the loop arrows */}
      <path d="M -80 -60 L 60 -60" stroke={RED} strokeWidth={10} strokeLinecap="round" fill="none" />
      <path d="M 60 -60 l -22 -16 M 60 -60 l -22 16" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" />
      <path d="M 60 20 L -80 20" stroke={RED} strokeWidth={10} strokeLinecap="round" fill="none" />
      <path d="M -80 20 l 22 -16 M -80 20 l 22 16" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" />
      <text x={-10} y={-88} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={24} fill={INK}>fake</text>
      <text x={-10} y={58} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={24} fill={INK}>real?</text>
    </g>
  );
};

/** A small check / cross card used in the protect + verify beats. */
const CheckCard: React.FC<{x: number; y: number; ok: boolean; label: string; scale?: number}> = ({
  x, y, ok, label, scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-210} y={-56} width={420} height={112} rx={24} fill={CREAM} stroke={INK} strokeWidth={9} />
    <circle cx={-160} cy={0} r={34} fill={ok ? TEAL : RED} stroke={INK} strokeWidth={7} />
    <text x={-160} y={12} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={CREAM}>
      {ok ? '✓' : '✕'}
    </text>
    <text x={42} y={12} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={26} fill={INK}>{label}</text>
  </g>
);

/** Small pill label used to caption diagram parts. */
const Tag: React.FC<{x: number; y: number; text: string; fill?: string; color?: string; scale?: number}> = ({
  x, y, text, fill = INK, color = CREAM, scale = 1,
}) => {
  const w = text.length * 26 + 54;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-w / 2} y={-30} width={w} height={60} rx={30} fill={fill} />
      <text y={11} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={30} fill={color}>{text}</text>
    </g>
  );
};

/** Simple flat editorial icons (no emoji dependency). */
const Glyph: React.FC<{kind: 'news' | 'money' | 'warning' | 'search' | 'compare' | 'check'}> = ({kind}) => {
  if (kind === 'news') {
    return (
      <g>
        <rect x={-36} y={-28} width={72} height={56} rx={7} fill={CREAM} stroke={INK} strokeWidth={6} />
        <rect x={-25} y={-16} width={24} height={20} fill={INK} />
        <path d="M8 -14 h18 M8 -2 h18 M8 10 h18 M-25 14 h24" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  }
  if (kind === 'money') {
    return (
      <g>
        <rect x={-38} y={-24} width={76} height={48} rx={9} fill={CREAM} stroke={INK} strokeWidth={6} />
        <circle r={12} fill="none" stroke={INK} strokeWidth={5} />
        <path d="M-27 0 h7 M20 0 h7" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  }
  if (kind === 'warning') {
    return (
      <g>
        <path d="M0 -32 L36 30 H-36 Z" fill={CREAM} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M0 -10 v16" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <circle cy={17} r={4} fill={INK} />
      </g>
    );
  }
  if (kind === 'search') {
    return (
      <g>
        <circle cx={-6} cy={-6} r={21} fill={CREAM} stroke={INK} strokeWidth={7} />
        <path d="M11 11 L29 29" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      </g>
    );
  }
  if (kind === 'compare') {
    return (
      <g fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
        <path d="M-28 -15 H28 M28 -15 l-10 -9 M28 -15 l-10 9" />
        <path d="M28 15 H-28 M-28 15 l10 -9 M-28 15 l10 9" />
      </g>
    );
  }
  return (
    <g>
      <circle r={29} fill={TEAL} stroke={INK} strokeWidth={6} />
      <path d="M-13 0 l9 10 l18 -21" fill="none" stroke={CREAM} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ---------- beat renderer (self-contained, reads its own time) ----------

const Beat: React.FC<{t: number}> = ({t}) => {
  const frame = Math.round(t * FPS);
  const {fps} = useVideoConfig();
  const p = (a: number, b: number, easing = Easing.inOut(Easing.cubic)) =>
    interpolate(t, [a, b], [0, 1], {...clamp, easing});
  const bounce = (a: number) => spring({frame: frame - a * fps, fps, config: {damping: 9, stiffness: 140}});
  const inB = (a: number, b: number) => t >= a && t < b;
  const blink = frame % 70 < 4;

  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {/* ---- BEAT 1: hook — a face that seems real, then the "never said a word" reveal ---- */}
      {inB(T.hook, T.name) ? (
        <g>
          <g transform={`translate(540 620) scale(${bounce(T.hook)})`}>
            <Screen w={560} h={640}>
              <FakeFace mouthOpen={(Math.sin((t - T.hook) * 7) + 1) / 2} glitch={p(T.tapi + 0.2, T.tapi + 0.8)} />
            </Screen>
          </g>
          <g transform={`translate(820 1440) scale(${bounce(T.hook + 0.5) * 0.4})`}>
            <StudentKid mood="neutral" look={0.4} blink={blink} wave={Math.sin(t * 2) * 10} />
          </g>
          <g opacity={p(T.hook + 1.2, T.hook + 1.7)}>
            <Tag x={280} y={1080} text="WAJAHNYA NYATA" fill={TEAL} scale={0.8} />
          </g>
          <g opacity={p(T.never, T.never + 0.5)}>
            <Tag x={300} y={1220} text="TAK PERNAH BERBICARA" fill={RED} scale={0.8} />
          </g>
        </g>
      ) : null}

      {/* ---- BEAT 2: the name — "deep fake" ---- */}
      {inB(T.name, T.how) ? (
        <g>
          <g transform={`translate(540 560) scale(${bounce(T.name) * 0.8})`}>
            <Screen w={460} h={520}>
              <FakeFace />
            </Screen>
          </g>
          <g opacity={p(T.name + 0.8, T.name + 1.3)} transform={`translate(540 980) scale(${bounce(T.name + 0.8)})`}>
            <rect x={-330} y={-64} width={660} height={128} rx={26} fill={INK} />
            <text y={-4} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={56} fill={CREAM}>DEEP FAKE</text>
            <text y={44} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={28} fill={RED}>bukan orang yang mengucapkannya</text>
          </g>
          <g transform={`translate(250 1400) scale(${bounce(T.name + 0.5) * 0.4})`}>
            <HelperRobot mood="neutral" blink={blink} arm={-20} />
          </g>
        </g>
      ) : null}

      {/* ---- BEAT 3: how — the GAN loop ---- */}
      {inB(T.how, T.goodUse) ? (
        <g>
          <g transform={`translate(540 560) scale(${bounce(T.how) * 1.1})`}>
            <GanLoop lit={p(T.how + 0.2, T.how + 2.0)} />
          </g>
          <g opacity={p(T.how + 1.2, T.how + 1.7)}>
            <Tag x={280} y={920} text="AI MEMBUAT WAJAH" fill={TEAL} />
          </g>
          <g opacity={p(T.how + 2.2, T.how + 2.7)} transform={`translate(540 1160) scale(${bounce(T.how + 2.2)})`}>
            <rect x={-330} y={-52} width={660} height={104} rx={52} fill={CREAM} stroke={INK} strokeWidth={9} />
            <text y={14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={28} fill={INK}>
              dua jaringan "bermain" sampai meyakinkan
            </text>
          </g>
          <g transform={`translate(820 1440) scale(${bounce(T.how + 0.4) * 0.4})`}>
            <StudentKid mood="curious" look={-0.3} blink={blink} />
          </g>
        </g>
      ) : null}

      {/* ---- BEAT 4: the good side — entertainment & creative ---- */}
      {inB(T.goodUse, T.danger) ? (
        <g>
          <g transform={`translate(540 560) scale(${bounce(T.goodUse) * 0.9})`}>
            <Screen w={560} h={420}>
              <FakeFace scale={0.8} />
              <rect x={-150} y={-180} width={60} height={18} rx={6} fill={INK} />
              <rect x={-70} y={-180} width={60} height={18} rx={6} fill={RED} />
              <rect x={10} y={-180} width={60} height={18} rx={6} fill={INK} />
            </Screen>
          </g>
          <g opacity={p(T.goodUse + 1.0, T.goodUse + 1.5)}>
            <Tag x={300} y={900} text="HIBURAN" fill={TEAL} />
            <Tag x={780} y={900} text="INDUSTRI KREATIF" fill={INK} />
          </g>
          <g transform={`translate(250 1400) scale(${bounce(T.goodUse + 0.4) * 0.4})`}>
            <HelperRobot mood="happy" blink={blink} arm={-40} />
          </g>
        </g>
      ) : null}

      {/* ---- BEAT 5: the dangers — three risk icons ---- */}
      {inB(T.danger, T.imagine) ? (
        <g>
          {([
            {label: 'BERITA PALSU', kind: 'news' as const, x: 280, y: 760},
            {label: 'PENIPUAN', kind: 'money' as const, x: 540, y: 760},
            {label: 'PENCEMARAN NAMA BAIK', kind: 'warning' as const, x: 800, y: 760},
          ]).map((r, i) => (
            <g key={r.label} opacity={p(T.danger + 0.3 + i * 0.5, T.danger + 0.8 + i * 0.5)} transform={`translate(${r.x} ${r.y}) scale(${bounce(T.danger + 0.3 + i * 0.5) * 0.78})`}>
              <circle r={90} fill={CREAM} stroke={INK} strokeWidth={9} />
              <g transform="scale(1.5)"><Glyph kind={r.kind} /></g>
              <text y={150} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={26} fill={INK}>{r.label}</text>
            </g>
          ))}
          <g transform={`translate(820 1440) scale(${bounce(T.danger + 0.4) * 0.4})`}>
            <StudentKid mood="surprised" blink={blink} />
          </g>
        </g>
      ) : null}

      {/* ---- BEAT 6: imagine — a fake call asking for money ---- */}
      {inB(T.imagine, T.protect) ? (
        <g>
          <g transform={`translate(540 600) scale(${bounce(T.imagine) * 0.9})`}>
            <Screen w={480} h={560}>
              <FakeFace scale={0.85} />
              <g transform="translate(120 -140)">
                <rect x={-90} y={-50} width={180} height={100} rx={22} fill={RED} stroke={INK} strokeWidth={7} />
                <text y={14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={CREAM}>Rp?</text>
              </g>
            </Screen>
          </g>
          <g opacity={p(T.imagine + 1.2, T.imagine + 1.7)}>
            <Tag x={540} y={1000} text="ORANG TERDEKATMU" fill={TEAL} />
          </g>
          <g opacity={p(T.imagine + 2.0, T.imagine + 2.5)} transform={`translate(540 1180) scale(${bounce(T.imagine + 2.0)})`}>
            <rect x={-330} y={-52} width={660} height={104} rx={52} fill={CREAM} stroke={INK} strokeWidth={9} />
            <text y={14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={28} fill={INK}>
              padahal dia tidak pernah melakukannya
            </text>
          </g>
          <g transform={`translate(250 1400) scale(${bounce(T.imagine + 0.4) * 0.4})`}>
            <StudentKid mood="sad" blink={blink} />
          </g>
        </g>
      ) : null}

      {/* ---- BEAT 7: protect — don't trust a viral video ---- */}
      {inB(T.protect, T.verify) ? (
        <g>
          <g transform={`translate(540 560) scale(${bounce(T.protect) * 0.9})`}>
            <Screen w={520} h={420}>
              <FakeFace scale={0.8} />
              <text y={182} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={28} fill={INK}>VIRAL?</text>
            </Screen>
          </g>
          <g opacity={p(T.protect + 1.0, T.protect + 1.5)}>
            <CheckCard x={300} y={900} ok={false} label="LANGSUNG PERCAYA" scale={0.85} />
            <CheckCard x={780} y={900} ok={true} label="CEK DULU" scale={0.85} />
          </g>
          <g transform={`translate(820 1440) scale(${bounce(T.protect + 0.4) * 0.4})`}>
            <StudentKid mood="curious" look={0.3} blink={blink} />
          </g>
        </g>
      ) : null}

      {/* ---- BEAT 8: verify — check source, compare, verify ---- */}
      {inB(T.verify, T.payoff) ? (
        <g>
          {([
            {label: 'PERIKSA SUMBER', kind: 'search' as const, x: 300, y: 620},
            {label: 'CARI PEMBANDING', kind: 'compare' as const, x: 780, y: 620},
            {label: 'VERIFIKASI', kind: 'check' as const, x: 540, y: 940},
          ]).map((r, i) => (
            <g key={r.label} opacity={p(T.verify + 0.3 + i * 0.5, T.verify + 0.8 + i * 0.5)} transform={`translate(${r.x} ${r.y}) scale(${bounce(T.verify + 0.3 + i * 0.5) * 0.72})`}>
              <rect x={-170} y={-70} width={340} height={140} rx={26} fill={CREAM} stroke={INK} strokeWidth={9} />
              <g transform="translate(0 -22)"><Glyph kind={r.kind} /></g>
              <text y={48} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={26} fill={INK}>{r.label}</text>
            </g>
          ))}
          <g transform={`translate(250 1400) scale(${bounce(T.verify + 0.4) * 0.4})`}>
            <HelperRobot mood="happy" blink={blink} arm={-30} />
          </g>
        </g>
      ) : null}

      {/* ---- BEAT 9: payoff + final — seeing isn't believing ---- */}
      {inB(T.payoff, 99) ? (
        <g>
          <g transform={`translate(540 540) scale(${bounce(T.payoff) * 0.8})`}>
            <Screen w={440} h={380}>
              <FakeFace scale={0.75} />
            </Screen>
          </g>
          <g opacity={p(T.payoff + 1.0, T.payoff + 1.5)} transform={`translate(540 940) scale(${bounce(T.payoff + 1.0)})`}>
            <rect x={-360} y={-60} width={720} height={120} rx={26} fill={INK} />
            <text y={-2} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={CREAM}>MELIHAT ≠ PERCAYA</text>
            <text y={42} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={26} fill={RED}>di era AI</text>
          </g>
          <g opacity={p(T.final, T.final + 0.5)} transform={`translate(540 1160) scale(${bounce(T.final)})`}>
            <rect x={-360} y={-52} width={720} height={104} rx={52} fill={TEAL} />
            <text y={14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={34} fill={CREAM}>
              jadilah pengguna yang cerdas
            </text>
          </g>
          <g transform={`translate(820 1440) scale(${bounce(T.payoff + 0.4) * 0.4})`}>
            <StudentKid mood="happy" blink={blink} wave={Math.sin(t * 2) * 14} />
          </g>
        </g>
      ) : null}
    </svg>
  );
};

/** A full-frame beat: its own background + camera + grid + picture. Reused by Transition. */
const BEAT_CAM: CameraKey[] = [
  {t: 0, x: 540, y: 960, zoom: 1.0},
  {t: T.name, x: 540, y: 950, zoom: 1.05},
  {t: T.how, x: 540, y: 970, zoom: 1.03},
  {t: T.goodUse, x: 540, y: 955, zoom: 1.02},
  {t: T.danger, x: 540, y: 965, zoom: 1.04},
  {t: T.protect, x: 540, y: 950, zoom: 1.03},
  {t: T.payoff, x: 540, y: 960, zoom: 1.06},
  {t: 99, x: 540, y: 960, zoom: 1.06},
];

/** A full-frame beat: its own background + camera + grid + picture. Reused by Transition. */
const BeatFrame: React.FC<{t: number}> = ({t}) => {
  const c = cameraAt(BEAT_CAM, t);
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: bgFor(t), overflow: 'hidden'}}>
      {/* faint editorial grid */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 8}).map((_, i) => (
          <line key={`v${i}`} x1={120 * (i + 1)} y1={0} x2={120 * (i + 1)} y2={1920} stroke={INK} strokeWidth={2} opacity={0.06} />
        ))}
        {Array.from({length: 15}).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={120 * (i + 1)} x2={1080} y2={120 * (i + 1)} stroke={INK} strokeWidth={2} opacity={0.06} />
        ))}
      </svg>
      <div
        style={{
          position: 'absolute', inset: 0, transformOrigin: '0 0',
          transform: `translate(540px, 960px) rotate(${c.rotate}deg) scale(${c.zoom}) translate(${-c.x}px, ${-c.y}px)`,
        }}
      >
        <Beat t={t} />
      </div>
    </div>
  );
};

export const DeepfakeId: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // The beat index the current time belongs to (last boundary at or before t).
  let active = 0;
  BEAT.forEach((b, i) => { if (t >= b.at) active = i; });

  // A transition is centred on each beat's start (except the first).
  const trans = active > 0 ? BEAT[active].kind : null;
  const cutAt = active > 0 ? BEAT[active].at : 0;
  const inTransition = trans !== null && Math.abs(t - cutAt) < 0.25;

  return (
    <AbsoluteFill style={{backgroundColor: bgFor(t)}}>
      {inTransition && trans ? (
        <Transition
          at={cutAt}
          kind={trans}
          seconds={0.5}
          from={<BeatFrame t={cutAt - 0.25} />}
          to={<BeatFrame t={cutAt + 0.25} />}
        />
      ) : (
        <BeatFrame t={t} />
      )}

      {/* title (outside the transition so it doesn't slide) */}
      <Title t={t}>{titleFor(t)}</Title>

      {narration.audio ? <Audio src={staticFile(narration.audio)} /> : null}
      <SfxCue at={Math.round(T.hook * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.name * FPS)} name="ding" volume={0.45} />
      <SfxCue at={Math.round(T.how * FPS)} name="whoosh" volume={0.4} />
      <SfxCue at={Math.round(T.goodUse * FPS)} name="shimmer" volume={0.4} />
      <SfxCue at={Math.round(T.danger * FPS)} name="bass-hit" volume={0.45} />
      <SfxCue at={Math.round(T.protect * FPS)} name="pop" volume={0.45} />
      <SfxCue at={Math.round(T.verify * FPS)} name="tick" volume={0.4} />
      <SfxCue at={Math.round(T.payoff * FPS)} name="riser" volume={0.45} />

      <KaraokeCaption
        words={narration.words}
        bottom={210}
        textSize={44}
        wordsPerLine={4}
        highlightColor={'#ff7a52'}
        baseColor={CREAM}
        inactiveOpacity={0.85}
        scrim={INK}
      />
    </AbsoluteFill>
  );
};

/** Title — a springing headline that re-springs on each beat's start. */
const Title: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => {
  const frame = useCurrentFrame();
  // the beat this title belongs to = the last boundary at or before t
  const idx = BEAT.reduce((acc, b, i) => (t >= b.at ? i : acc), 0);
  const from = BEAT[idx].at;
  if (frame < from * FPS) return null;
  const s = spring({frame: frame - from * FPS, fps: FPS, config: {damping: 11, stiffness: 180}});
  return (
    <div
      style={{
        position: 'absolute', top: 120, left: 40, right: 40, textAlign: 'center',
        fontFamily: theme.fonts.sans, fontWeight: 900, fontSize: 74, lineHeight: 1.05, whiteSpace: 'pre-line',
        color: INK, textShadow: `0 7px 0 ${CREAM}`, transform: `scale(${0.7 + 0.3 * s})`,
      }}
    >
      {children}
    </div>
  );
};

export default DeepfakeId;