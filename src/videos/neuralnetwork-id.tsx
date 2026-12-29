import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {NEURO, NeuronKid} from '../components/brand/NeuronKid';
import {findPhrase} from '../lib/kinetic-gen';
import {theme} from '../theme';
import narrationJson from '../../public/narration/neuralnetwork-id/narration.json';

const narration = narrationJson as Narration;
const FPS = 30;

/**
 * "Field-notes" variant of the laboratory-notebook palette for the Indonesian
 * neural-network explainer — same warm ink, but an AMBER accent (signal /
 * learning) and MINT machine-side, so NeuralNetworkId reads as its own video
 * next to Neuro (red/teal).
 */
const NID = {
  ...NEURO,
  red: '#d9822b', // amber accent: learning signal, error, correction
  redDark: '#b5661c',
  teal: '#5c8a6e', // mint: the machine side
  tealDark: '#476e56',
};

const m = NID;
const INK = m.ink;
const PAPER = m.paper;
const MINT = '#e2ece4'; // cool alternate background
const ACCENT = m.red;
const MACHINE = m.teal;
const CREAM = m.cream;
const GREY = m.grey;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Start (s) of a spoken phrase. Throws, so a script edit can't silently desync the picture. */
const at = (phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  if (i === null) throw new Error(`neuralnetwork-id: phrase not in narration: ${phrase}`);
  return narration.words[i].t0;
};

/** Words that tokenise oddly need a substring lookup. */
const atWord = (match: RegExp) => {
  const w = narration.words.find((x) => match.test(x.w));
  if (!w) throw new Error(`neuralnetwork-id: word not in narration: ${match}`);
  return w.t0;
};

const T = {
  hook: at('Pernahkah'),
  name: atWord(/Neural/),
  inspired: at('Terinspirasi'),
  cat: at('Bayangkan'),
  process: atWord(/Otak/),
  same: at('Neural Network bekerja'),
  layers: at('Data'),
  inputLayer: atWord(/lapisan/),
  hiddenLayer: at('lapisan-lapisan'),
  eachNeuron: at('Setiap'),
  training: at('Awalnya'),
  wrong: atWord(/salah,/),
  trainingWord: atWord(/training,/),
  weights: at('bobot'),
  moreData: at('Semakin'),
  deepLearning: at('Inilah'),
  payoff: at('Teknologi yang membuat AI'),
};

export const NID_FRAMES = Math.ceil((narration.duration + 1.6) * FPS);

/** Background per beat — hard cuts, alternating warm paper and cool mint paper. */
const bgFor = (t: number): string => {
  if (t < T.name) return PAPER;
  if (t < T.inspired) return MINT;
  if (t < T.cat) return PAPER;
  if (t < T.process) return MINT;
  if (t < T.same) return PAPER;
  if (t < T.layers) return MINT;
  if (t < T.eachNeuron) return PAPER;
  if (t < T.training) return MINT;
  if (t < T.moreData) return PAPER;
  if (t < T.deepLearning) return MINT;
  return PAPER;
};

const Title: React.FC<{from: number; to: number; children: React.ReactNode; size?: number; top?: number}> = ({
  from, to, children, size = 78, top = 140,
}) => {
  const frame = useCurrentFrame();
  if (frame < from * FPS || frame >= to * FPS) return null;
  const s = spring({frame: frame - from * FPS, fps: FPS, config: {damping: 11, stiffness: 180}});
  return (
    <div
      style={{
        position: 'absolute', top, left: 40, right: 40, textAlign: 'center',
        fontFamily: theme.fonts.sans, fontWeight: 900, fontSize: size, lineHeight: 1.06,
        color: INK, textShadow: `0 7px 0 ${CREAM}`, transform: `scale(${0.7 + 0.3 * s})`,
      }}
    >
      {children}
    </div>
  );
};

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

/**
 * A hand-drawn biological neuron: soma at (0,0), dendrites branching in from
 * the left, one axon out to the right. `incoming` is a list of 0–1 progress
 * values (a dot per dendrite tip → soma); `axonPulse` (0–1, <0 hidden) sends
 * the firing spike from soma down the axon.
 */
const RealNeuron: React.FC<{
  scale?: number;
  incoming?: number[];
  axonPulse?: number;
  fire?: boolean;
  labels?: boolean;
}> = ({scale = 1, incoming = [], axonPulse = -1, fire = false, labels = false}) => {
  const tips: Array<[number, number]> = [
    [-175, -150],
    [-220, -20],
    [-160, 140],
  ];
  return (
    <g transform={`scale(${scale})`}>
      {/* dendrites — three limbs, fork at the tip */}
      <path d="M -46 -44 Q -100 -110 -175 -150 M -170 -132 L -215 -190 M -170 -132 L -215 -130" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <path d="M -66 -8 Q -140 -18 -220 -20 M -220 -20 L -270 -52 M -220 -20 L -270 12" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <path d="M -44 46 Q -100 110 -160 140 M -160 140 L -205 185 M -160 140 L -205 105" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
      {/* soma */}
      <circle cx={0} cy={0} r={66} fill={CREAM} stroke={INK} strokeWidth={11} />
      <circle cx={-14} cy={-14} r={19} fill={INK} opacity={0.55} />
      {/* axon — one long cable with myelin segments */}
      <line x1={66} y1={0} x2={330} y2={0} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      {[96, 156, 216, 276].map((x) => (
        <rect key={x} x={x} y={-21} width={44} height={42} rx={16} fill={CREAM} stroke={INK} strokeWidth={8} />
      ))}
      {/* axon terminals */}
      <path d="M 330 0 L 372 -38 M 330 0 L 380 0 M 330 0 L 372 38" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      {labels ? (
        <>
          <Tag x={-150} y={235} text="DENDRIT" fill={MACHINE} />
          <Tag x={230} y={105} text="AKSON" fill={MACHINE} />
        </>
      ) : null}
      {incoming.map((q, i) => {
        if (q <= 0 || q >= 1) return null;
        const [tx, ty] = tips[i];
        return (
          <circle key={i} cx={tx + (0 - tx) * q} cy={ty + (0 - ty) * q} r={15} fill={ACCENT} stroke={CREAM} strokeWidth={5} />
        );
      })}
      {axonPulse >= 0 && axonPulse <= 1 ? (
        <circle cx={-58 + (370 + 58) * axonPulse} cy={0} r={19} fill={ACCENT} stroke={CREAM} strokeWidth={6} />
      ) : null}
      {fire ? <circle cx={0} cy={0} r={84} fill="none" stroke={ACCENT} strokeWidth={9} opacity={0.55} /> : null}
    </g>
  );
};

/** A simplified artificial unit — used small in beats 2 and 3. */
const FakeUnit: React.FC<{scale?: number; x?: number; y?: number}> = ({scale = 1, x = 0, y = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {[-1, 0, 1].map((i) => (
      <g key={i}>
        <line x1={-190} y1={i * 80} x2={-66} y2={i * 52} stroke={INK} strokeWidth={8} />
        <circle cx={-220} cy={i * 86} r={34} fill={CREAM} stroke={INK} strokeWidth={9} />
        <text x={-220} y={i * 86 + 12} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={32} fill={INK}>{i + 1}</text>
      </g>
    ))}
    <circle cx={0} cy={0} r={76} fill={MACHINE} stroke={INK} strokeWidth={11} />
    <text y={13} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={CREAM}>Σ</text>
    <line x1={76} y1={0} x2={196} y2={0} stroke={INK} strokeWidth={11} strokeLinecap="round" />
    <circle cx={222} cy={0} r={30} fill={ACCENT} stroke={INK} strokeWidth={10} />
    <line x1={124} y1={-62} x2={124} y2={62} stroke={GREY} strokeWidth={7} strokeDasharray="10 12" />
  </g>
);

/** The layered network (input → hidden → hidden → output). `lit` 0–1 walks left→right. `back` 0–1 sweeps right→left in amber. */
const NetLayer: React.FC<{lit: number; back?: number; scale?: number}> = ({lit, back = 0, scale = 1}) => {
  const cols = [
    {x: -300, n: 3},
    {x: -100, n: 5},
    {x: 100, n: 5},
    {x: 300, n: 2},
  ];
  const lvl = (ci: number) => Math.max(0, Math.min(1, lit * 4 - ci));
  const backLvl = (ci: number) => Math.max(0, Math.min(1, back * 4 - (3 - ci)));
  const edges: Array<{x1: number; y1: number; x2: number; y2: number; ci: number; k: string}> = [];
  cols.slice(0, -1).forEach((c, ci) => {
    const nxt = cols[ci + 1];
    for (let i = 0; i < c.n; i++) {
      for (let j = 0; j < nxt.n; j++) {
        edges.push({
          x1: c.x + 32,
          y1: -180 + ((i + 0.5) * 360) / c.n,
          x2: nxt.x - 32,
          y2: -180 + ((j + 0.5) * 360) / nxt.n,
          ci,
          k: `${ci}-${i}-${j}`,
        });
      }
    }
  });
  return (
    <g transform={`scale(${scale})`}>
      {edges.map((e) => (
        <line
          key={e.k}
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          stroke={backLvl(e.ci) > 0.05 ? ACCENT : INK}
          strokeWidth={backLvl(e.ci) > 0.05 ? 7 : 5}
          opacity={0.18 + 0.45 * lvl(e.ci)}
        />
      ))}
      {cols.map((c, ci) =>
        Array.from({length: c.n}).map((_, ni) => {
          const y = -180 + ((ni + 0.5) * 360) / c.n;
          const l = lvl(ci);
          const b = backLvl(ci);
          return (
            <g key={`${ci}-${ni}`}>
              <circle cx={c.x} cy={y} r={34} fill={b > 0.1 ? ACCENT : l > 0.1 ? MACHINE : CREAM} stroke={INK} strokeWidth={9} />
              <circle cx={c.x} cy={y} r={13} fill={CREAM} opacity={l > 0.1 || b > 0.1 ? 0.9 : 0.4} />
            </g>
          );
        })
      )}
    </g>
  );
};

/** The cat, drawn flat: head, pointed ears, whiskers. */
const Cat: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse rx={112} ry={92} fill={CREAM} stroke={INK} strokeWidth={10} />
    <path d="M -92 -60 L -70 -130 L -34 -78 Z" fill={INK} />
    <path d="M 92 -60 L 70 -130 L 34 -78 Z" fill={INK} />
    <circle cx={-38} cy={-10} r={13} fill={INK} />
    <circle cx={38} cy={-10} r={13} fill={INK} />
    <path d="M -12 34 q 12 12 24 0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <path d="M 0 46 q 0 18 0 22" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <path d="M -60 40 L -118 32 M -60 52 L -118 56 M 60 40 L 118 32 M 60 52 L 118 56" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** A small "chip" of processed information — shape / colour / pattern. */
const InfoChip: React.FC<{x: number; y: number; label: string; kind: number; scale?: number}> = ({x, y, label, kind, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-120} y={-52} width={240} height={104} rx={22} fill={CREAM} stroke={INK} strokeWidth={9} />
    {kind === 0 ? <circle cx={-72} cy={0} r={30} fill="none" stroke={MACHINE} strokeWidth={9} /> : null}
    {kind === 1 ? <rect x={-102} y={-30} width={60} height={60} rx={12} fill={ACCENT} stroke={INK} strokeWidth={8} /> : null}
    {kind === 2 ? (
      <g>
        <circle cx={-96} cy={-16} r={9} fill={INK} />
        <circle cx={-72} cy={10} r={9} fill={INK} />
        <circle cx={-48} cy={-16} r={9} fill={INK} />
      </g>
    ) : null}
    <text x={22} y={12} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={30} fill={INK}>{label}</text>
  </g>
);

/** A flat human brain outline — used in the analogy beat. */
const Brain: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path
      d="M -100 30 q -34 -10 -30 -46 q 4 -34 40 -40 q 12 -34 52 -34 q 40 0 52 34 q 36 6 40 40 q 4 36 -30 46 q -8 30 -52 30 q -44 0 -52 -30 Z"
      fill={CREAM}
      stroke={INK}
      strokeWidth={10}
      strokeLinejoin="round"
    />
    <path d="M -60 -30 q 20 24 0 44 M -20 -52 q 24 28 0 60 M 24 -50 q 24 26 0 56 M 62 -30 q 18 22 0 42" fill="none" stroke={GREY} strokeWidth={7} strokeLinecap="round" />
  </g>
);

/** An eye — the sensor that feeds the brain. */
const Eye: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M -70 0 q 70 -56 140 0 q -70 56 -140 0 Z" fill={CREAM} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <circle r={26} fill={MACHINE} stroke={INK} strokeWidth={8} />
    <circle r={11} fill={INK} />
  </g>
);

export const NeuralNetworkId: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = (a: number, b: number, easing = Easing.inOut(Easing.cubic)) =>
    interpolate(t, [a, b], [0, 1], {...clamp, easing});
  const bounce = (a: number) => spring({frame: frame - a * fps, fps, config: {damping: 9, stiffness: 140}});
  const inBeat = (from: number, to: number) => t >= from && t < to;
  const blink = frame % 70 < 4;

  // ---- Beat 1: hook — the question mark over a real neuron ----
  const hookQ = inBeat(T.hook, T.name) ? bounce(T.hook + 0.5) : 0;

  // ---- Beat 2: the artificial unit replaces the real neuron ----
  const unitIn = inBeat(T.name, T.inspired) ? bounce(T.name) : 0;

  // ---- Beat 5: information chips flow into the unit ----
  const chipFlow = inBeat(T.process, T.same)
    ? [0, 1, 2].map((i) => {
        const start = at(['bentuk', 'warna', 'pola'][i]) - 0.15;
        return p(start, start + 0.5, Easing.out(Easing.cubic));
      })
    : [];

  // ---- Beat 7: layers light up left → right ----
  const netLit = inBeat(T.layers, T.eachNeuron) ? p(T.inputLayer - 0.1, T.hiddenLayer + 0.9) : 0;

  // ---- Beat 8: a single node — signal travels edge to edge ----
  const signal = inBeat(T.eachNeuron, T.training)
    ? (Math.max(0, t - T.eachNeuron - 0.5) % 1.2) / 1.2
    : -1;

  // ---- Beat 9: training — weights wobble, error drains, correction sweeps ----
  const dialing = inBeat(T.training, T.moreData);
  const wobble = dialing
    ? Math.sin((Math.max(0, t - T.weights) * 5.5)) * Math.max(0, 1 - p(T.weights + 0.3, T.moreData - 0.8)) * 34
    : 0;
  const learned = dialing ? p(T.weights + 0.5, T.moreData - 0.5, Easing.out(Easing.cubic)) : 0;
  const correction = inBeat(T.training, T.moreData) ? p(T.weights + 0.2, T.moreData - 0.6) : 0;

  // ---- Beat 10: more data → better pattern recognition ----
  const more = inBeat(T.moreData, T.deepLearning)
    ? {
        bars: p(T.moreData + 0.4, T.deepLearning - 0.6, Easing.out(Easing.cubic)),
        chips: p(T.moreData + 0.2, T.moreData + 1.4),
      }
    : null;

  // ---- Beat 11: deep learning + what it does ----
  const deep = inBeat(T.deepLearning, 99);
  const pill = (word: string) => p(at(word) - 0.15, at(word) + 0.25);

  return (
    <AbsoluteFill style={{backgroundColor: bgFor(t)}}>
      {/* faint notebook grid */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 8}).map((_, i) => (
          <line key={`v${i}`} x1={120 * (i + 1)} y1={0} x2={120 * (i + 1)} y2={1920} stroke={INK} strokeWidth={2} opacity={0.06} />
        ))}
        {Array.from({length: 15}).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={120 * (i + 1)} x2={1080} y2={120 * (i + 1)} stroke={INK} strokeWidth={2} opacity={0.06} />
        ))}
      </svg>

      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* ---- BEAT 1: hook — "how can a computer learn like a human?" ---- */}
        {inBeat(T.hook, T.name) ? (
          <g>
            <g transform={`translate(300 480) scale(${hookQ * 0.9})`}>
              <text textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={190} fill={ACCENT}>?</text>
            </g>
            <g transform={`translate(560 700) scale(${bounce(T.hook + 0.3) * 1.0})`}>
              <RealNeuron scale={1} labels={t >= T.hook + 2.4} />
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.hook + 0.5) * 0.62})`}>
              <NeuronKid blink={blink} showPencil thinking point={0.5} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 2: NEURAL NETWORK / jaringan saraf tiruan ---- */}
        {inBeat(T.name, T.inspired) ? (
          <g>
            <g transform={`translate(540 620) scale(${unitIn * 1.05})`}>
              <FakeUnit scale={1.15} />
            </g>
            <g opacity={p(T.name + 1.2, T.name + 1.7)} transform={`translate(540 1000) scale(${bounce(T.name + 1.2)})`}>
              <rect x={-380} y={-70} width={760} height={140} rx={26} fill={CREAM} stroke={INK} strokeWidth={10} />
              <text y={-6} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={54} fill={INK}>NEURAL NETWORK</text>
              <text y={48} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={32} fill={MACHINE}>jaringan saraf tiruan</text>
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.name + 0.6) * 0.5})`}>
              <NeuronKid blink={blink} showPencil happy point={0.55} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 3: inspired by the human brain ---- */}
        {inBeat(T.inspired, T.cat) ? (
          <g>
            <g transform={`translate(250 560) scale(${bounce(T.inspired) * 0.6})`}>
              <RealNeuron scale={1} labels={false} />
            </g>
            <g opacity={p(T.inspired + 1.4, T.inspired + 2.0)}>
              <line x1={470} y1={570} x2={600} y2={570} stroke={ACCENT} strokeWidth={11} strokeLinecap="round" />
              <path d="M 600 570 l -32 -22 M 600 570 l -32 22" fill="none" stroke={ACCENT} strokeWidth={11} strokeLinecap="round" />
              <text x={520} y={460} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={28} fill={INK}>TERINSPIRASI</text>
            </g>
            <g transform={`translate(790 580) scale(${bounce(T.inspired + 2.2) * 0.72})`}>
              <FakeUnit scale={1} />
            </g>
            <g opacity={p(T.inspired + 0.8, T.inspired + 1.3)}>
              <Tag x={240} y={900} text="OTAK MANUSIA" fill={INK} />
              <Tag x={790} y={900} text="NEURON BUATAN" fill={MACHINE} />
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.inspired + 0.5) * 0.55})`}>
              <NeuronKid blink={blink} showPencil happy point={0.6} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 4: learning to recognise a cat ---- */}
        {inBeat(T.cat, T.process) ? (
          <g>
            <g transform={`translate(540 620) scale(${bounce(T.cat) * 1.15})`}>
              <Cat x={0} y={0} />
            </g>
            <g opacity={p(T.cat + 1.0, T.cat + 1.5)} transform="translate(540 1010)">
              <rect x={-300} y={-52} width={600} height={104} rx={52} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text y={14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={42} fill={INK}>
                belajar mengenali kucing
              </text>
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.cat + 0.5) * 0.5})`}>
              <NeuronKid blink={blink} showPencil happy point={0.45} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 5: shape, colour, pattern flow into the unit ---- */}
        {inBeat(T.process, T.same) ? (
          <g>
            <g transform={`translate(540 560) scale(${bounce(T.process) * 0.95})`}>
              <FakeUnit scale={1} />
            </g>
            {[
              {label: 'BENTUK', kind: 0, y: 380},
              {label: 'WARNA', kind: 1, y: 560},
              {label: 'POLA', kind: 2, y: 740},
            ].map((c, i) => (
              <g key={c.label} opacity={chipFlow[i]} transform={`translate(${170 + (1 - chipFlow[i]) * -140} ${c.y})`}>
                <InfoChip x={0} y={0} label={c.label} kind={c.kind} scale={0.9} />
              </g>
            ))}
            <g opacity={p(T.process + 3.4, T.process + 3.9)}>
              <line x1={300} y1={560} x2={390} y2={560} stroke={ACCENT} strokeWidth={10} strokeLinecap="round" />
              <path d="M 390 560 l -26 -18 M 390 560 l -26 18" fill="none" stroke={ACCENT} strokeWidth={10} strokeLinecap="round" />
            </g>
            <g opacity={p(T.process + 4.0, T.process + 4.5)} transform="translate(540 1010)">
              <rect x={-330} y={-52} width={660} height={104} rx={52} fill={INK} />
              <text y={14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={38} fill={CREAM}>
                otak memproses informasi
              </text>
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 6: same principle — brain vs network ---- */}
        {inBeat(T.same, T.layers) ? (
          <g>
            <g opacity={p(T.same + 0.2, T.same + 0.6)}>
              <g transform={`translate(250 560) scale(${bounce(T.same + 0.2) * 1.4})`}>
                <Brain x={0} y={0} />
              </g>
              <g transform={`translate(850 560) scale(${bounce(T.same + 0.3) * 0.75})`}>
                <NetLayer lit={1} scale={0.62} />
              </g>
              <line x1={460} y1={560} x2={650} y2={560} stroke={ACCENT} strokeWidth={10} strokeLinecap="round" strokeDasharray="14 14" />
              <path d="M 650 560 l -28 -20 M 650 560 l -28 20" fill="none" stroke={ACCENT} strokeWidth={10} strokeLinecap="round" />
              <text x={555} y={420} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={30} fill={INK}>prinsip serupa</text>
            </g>
            <g opacity={p(T.same + 0.9, T.same + 1.4)}>
              <Tag x={250} y={830} text="OTAK" fill={INK} />
              <Tag x={830} y={830} text="NEURAL NETWORK" fill={MACHINE} />
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.same + 0.5) * 0.5})`}>
              <NeuronKid blink={blink} showPencil thinking point={0.5} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 7: layers — input, hidden, output ---- */}
        {inBeat(T.layers, T.eachNeuron) ? (
          <g>
            <g transform={`translate(540 620) scale(${bounce(T.layers) * 0.9})`}>
              <NetLayer lit={netLit} />
            </g>
            <g opacity={p(T.inputLayer, T.inputLayer + 0.4)}>
              <Tag x={275} y={900} text="INPUT" fill={INK} />
            </g>
            <g opacity={p(T.hiddenLayer, T.hiddenLayer + 0.4)}>
              <Tag x={540} y={900} text="TERSEMBUNYI" fill={MACHINE} />
              <Tag x={805} y={900} text="OUTPUT" fill={ACCENT} />
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.layers + 0.4) * 0.55})`}>
              <NeuronKid blink={blink} showPencil thinking point={0.45} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 8: each neuron passes information to the next ---- */}
        {inBeat(T.eachNeuron, T.training) ? (
          <g>
            <g transform={`translate(540 600) scale(${bounce(T.eachNeuron) * 1.0})`}>
              <FakeUnit scale={1.1} />
            </g>
            {signal >= 0 ? (
              <circle cx={298 + 486 * signal} cy={600} r={20} fill={ACCENT} stroke={CREAM} strokeWidth={6} />
            ) : null}
            <g opacity={p(T.eachNeuron + 1.6, T.eachNeuron + 2.1)} transform="translate(540 980)">
              <rect x={-340} y={-52} width={680} height={104} rx={52} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text y={14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={32} fill={INK}>
                neuron → neuron, informasi diteruskan
              </text>
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.eachNeuron + 0.4) * 0.5})`}>
              <NeuronKid blink={blink} showPencil point={0.6} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 9: training — wrong at first, weights corrected by error ---- */}
        {inBeat(T.training, T.moreData) ? (
          <g>
            <g transform={`translate(540 520) scale(${bounce(T.training) * 0.9})`}>
              <rect x={-330} y={-170} width={660} height={340} rx={30} fill={CREAM} stroke={INK} strokeWidth={11} />
              {[-1, 0, 1].map((i) => (
                <g key={i} transform={`translate(${i * 190} 0)`}>
                  <circle r={80} fill={PAPER} stroke={INK} strokeWidth={10} />
                  {[-40, 0, 40].map((a) => (
                    <line
                      key={a}
                      x1={Math.sin((a * Math.PI) / 180) * 62}
                      y1={-Math.cos((a * Math.PI) / 180) * 62}
                      x2={Math.sin((a * Math.PI) / 180) * 72}
                      y2={-Math.cos((a * Math.PI) / 180) * 72}
                      stroke={GREY}
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                  ))}
                  <g transform={`rotate(${i * 60 + wobble * (i + 1) * 0.5})`}>
                    <line x1={0} y1={-54} x2={0} y2={54} stroke={ACCENT} strokeWidth={12} strokeLinecap="round" />
                    <circle r={18} fill={INK} />
                  </g>
                  <text y={128} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={32} fill={INK}>w{i + 1}</text>
                </g>
              ))}
              <text y={-120} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={30} fill={INK} opacity={0.6}>BOBOT — DIPERBAIKI</text>
            </g>
            {/* error gauge drains as training proceeds */}
            <g opacity={p(T.wrong, T.wrong + 0.5)} transform="translate(540 880)">
              <rect x={-300} y={-46} width={600} height={92} rx={46} fill={CREAM} stroke={INK} strokeWidth={10} />
              <rect x={-288} y={-34} width={Math.max(40, 576 * (1 - 0.85 * learned))} height={68} rx={34} fill={ACCENT} />
              <text x={0} y={13} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={36} fill={INK}>KESALAHAN</text>
            </g>
            {/* correction sweeps the network right → left */}
            <g opacity={p(T.weights + 1.0, T.weights + 1.5)}>
              <g transform="translate(540 1180) scale(0.5)">
                <NetLayer lit={1} back={correction} />
              </g>
            </g>
            <g transform={`translate(540 1440) scale(${bounce(T.training + 0.3) * 0.5})`}>
              <NeuronKid blink={blink} showPencil surprised={learned < 0.5} happy={learned >= 0.5} point={0.35} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 10: more data + training → better recognition ---- */}
        {inBeat(T.moreData, T.deepLearning) ? (
          <g>
            <g opacity={more ? more.chips : 0}>
              {[0, 1, 2, 3, 4].map((i) => (
                <g key={i} transform={`translate(${230 + i * 155} 520) scale(${0.55 + 0.1 * more!.bars})`}>
                  <rect x={-70} y={-70} width={140} height={140} rx={20} fill={CREAM} stroke={INK} strokeWidth={9} />
                  <circle cy={-16} r={26} fill={i % 2 ? MACHINE : ACCENT} stroke={INK} strokeWidth={7} />
                  <rect x={-34} y={26} width={68} height={16} rx={8} fill={INK} opacity={0.6} />
                </g>
              ))}
              <text y={0} x={540} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={30} fill={INK} opacity={0.7}>DATA + LATIHAN</text>
            </g>
            {/* accuracy bar climbs */}
            <g opacity={p(T.moreData + 0.8, T.moreData + 1.3)} transform="translate(540 860)">
              <rect x={-330} y={-50} width={660} height={100} rx={50} fill={CREAM} stroke={INK} strokeWidth={10} />
              <rect x={-318} y={-38} width={Math.max(60, 636 * (0.25 + 0.75 * (more ? more.bars : 0)))} height={76} rx={38} fill={MACHINE} />
              <text x={0} y={14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={38} fill={CREAM}>MENGENALI POLA</text>
            </g>
            <g opacity={p(T.deepLearning - 1.4, T.deepLearning - 0.9)} transform="translate(540 1080)">
              <text textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={150} fill={ACCENT}>✓</text>
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.moreData + 0.4) * 0.55})`}>
              <NeuronKid blink={blink} showPencil happy point={0.5} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 11: deep learning — gambar, suara, teks ---- */}
        {inBeat(T.deepLearning, 99) ? (
          <g>
            <g transform={`translate(540 560) scale(${bounce(T.deepLearning) * 0.8})`}>
              <NetLayer lit={1} />
            </g>
            <g opacity={p(T.deepLearning + 0.8, T.deepLearning + 1.3)} transform={`translate(540 940) scale(${bounce(T.deepLearning + 0.8)})`}>
              <rect x={-380} y={-70} width={760} height={140} rx={26} fill={INK} />
              <text y={-6} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={62} fill={CREAM}>DEEP LEARNING</text>
              <text y={50} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={32} fill={ACCENT}>dasar dari AI modern</text>
            </g>
            <g>
              <g opacity={pill('gambar')}>
                <Tag x={230} y={1150} text="GAMBAR" fill={MACHINE} />
              </g>
              <g opacity={pill('suara')}>
                <Tag x={540} y={1150} text="SUARA" fill={INK} />
              </g>
              <g opacity={pill('teks')}>
                <Tag x={850} y={1150} text="TEKS" fill={ACCENT} />
              </g>
            </g>
            <g transform={`translate(540 1420) scale(${bounce(T.deepLearning + 0.5) * 0.6})`}>
              <NeuronKid blink={blink} showPencil happy point={0.7} />
            </g>
          </g>
        ) : null}
      </svg>

      {/* ---------- beat titles ---------- */}
      <Title from={T.hook} to={T.name} size={72}>BELAJAR<br />SEPERTI MANUSIA?</Title>
      <Title from={T.name} to={T.inspired} size={70}>NEURAL<br />NETWORK</Title>
      <Title from={T.inspired} to={T.cat} size={70}>DARI OTAK<br />MANUSIA</Title>
      <Title from={T.cat} to={T.process} size={70}>BELAJAR MENGENALI<br />KUCING</Title>
      <Title from={T.process} to={T.same} size={70}>BENTUK · WARNA<br />· POLA</Title>
      <Title from={T.same} to={T.layers} size={70}>PRINSIP<br />SERUPA</Title>
      <Title from={T.layers} to={T.eachNeuron} size={70}>LAPISAN-LAPISAN<br />NEURON</Title>
      <Title from={T.eachNeuron} to={T.training} size={70}>NEURON →<br />NEURON</Title>
      <Title from={T.training} to={T.moreData} size={70}>TRAINING:<br />BETULKAN KESALAHAN</Title>
      <Title from={T.moreData} to={T.deepLearning} size={70}>SEMAKIN BANYAK<br />DATA</Title>
      <Title from={T.deepLearning} to={99} size={70}>DEEP<br />LEARNING</Title>

      {narration.audio ? <Audio src={staticFile(narration.audio)} /> : null}
      <SfxCue at={Math.round(T.hook * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.name * FPS)} name="ding" volume={0.45} />
      <SfxCue at={Math.round(T.inspired * FPS)} name="whoosh" volume={0.4} />
      <SfxCue at={Math.round(T.cat * FPS)} name="pop" volume={0.4} />
      <SfxCue at={Math.round(T.process * FPS)} name="tick" volume={0.4} />
      <SfxCue at={Math.round(T.same * FPS)} name="shimmer" volume={0.4} />
      <SfxCue at={Math.round(T.layers * FPS)} name="pop" volume={0.45} />
      <SfxCue at={Math.round(T.eachNeuron * FPS)} name="tick" volume={0.4} />
      <SfxCue at={Math.round(T.training * FPS)} name="bass-hit" volume={0.4} />
      <SfxCue at={Math.round(T.moreData * FPS)} name="shimmer" volume={0.4} />
      <SfxCue at={Math.round(T.deepLearning * FPS)} name="riser" volume={0.45} />

      <KaraokeCaption words={narration.words} bottom={230} textSize={52} highlightColor={ACCENT} baseColor={CREAM} inactiveOpacity={0.75} scrim={INK} />
    </AbsoluteFill>
  );
};

export default NeuralNetworkId;
