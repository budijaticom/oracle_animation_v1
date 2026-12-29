import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {NEURO, NeuronKid} from '../components/brand/NeuronKid';
import {findPhrase} from '../lib/kinetic-gen';
import {theme} from '../theme';
import narrationJson from '../../public/narration/neuro/narration.json';

const narration = narrationJson as Narration;
const FPS = 30;
const m = NEURO;
const INK = m.ink;
const PAPER = m.paper;
const SAGE = '#dfe9e4';
const RED = m.red;
const TEAL = m.teal;
const CREAM = m.cream;
const GREY = m.grey;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Start (s) of a spoken phrase. Throws, so a script edit can't silently desync the picture. */
const at = (phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  if (i === null) throw new Error(`neuro: phrase not in narration: ${phrase}`);
  return narration.words[i].t0;
};

/** Words that tokenise oddly ("In 1943," → in1943) need a substring lookup. */
const atWord = (match: RegExp) => {
  const w = narration.words.find((x) => match.test(x.w));
  if (!w) throw new Error(`neuro: word not in narration: ${match}`);
  return w.t0;
};

const T = {
  hook: at('Your brain runs'),
  dendrites: at('One neuron takes'),
  mcp: atWord(/1943/),
  recipe: at('Number the inputs'),
  perceptron: atWord(/1958/),
  nudging: at('by nudging'),
  noRule: at('Nobody typed'),
  layers: at("Today's networks"),
  inputLayer: at('an input layer'),
  hiddenLayer: at('hidden layers'),
  outputLayer: at('an output layer'),
  backprop: atWord(/1986/),
  trace: at('to trace each'),
  nudgeThem: at('and nudge them'),
  loop: at('See a dog'),
  dogSeen: atWord(/dog,/),
  dogMiss: atWord(/miss,/),
  dogAdjust: atWord(/adjust,/),
  payoff: at("It's a loose borrowing"),
  turned: at('But it turned'),
};

export const NEURO_FRAMES = Math.ceil((narration.duration + 1.6) * FPS);

/** Background per beat — hard cuts, alternating warm paper and cool sage paper. */
const bgFor = (t: number): string => {
  if (t < T.dendrites) return PAPER;
  if (t < T.mcp) return SAGE;
  if (t < T.recipe) return PAPER;
  if (t < T.perceptron) return SAGE;
  if (t < T.noRule) return PAPER;
  if (t < T.layers) return SAGE;
  if (t < T.backprop) return PAPER;
  if (t < T.loop) return SAGE;
  if (t < T.payoff) return PAPER;
  if (t < T.turned) return SAGE;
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
          <Tag x={-150} y={235} text="DENDRITES" fill={TEAL} />
          <Tag x={230} y={105} text="AXON" fill={TEAL} />
        </>
      ) : null}
      {incoming.map((q, i) => {
        if (q <= 0 || q >= 1) return null;
        const [tx, ty] = tips[i];
        return (
          <circle key={i} cx={tx + (0 - tx) * q} cy={ty + (0 - ty) * q} r={15} fill={RED} stroke={CREAM} strokeWidth={5} />
        );
      })}
      {axonPulse >= 0 && axonPulse <= 1 ? (
        <circle cx={-58 + (370 + 58) * axonPulse} cy={0} r={19} fill={RED} stroke={CREAM} strokeWidth={6} />
      ) : null}
      {fire ? <circle cx={0} cy={0} r={84} fill="none" stroke={RED} strokeWidth={9} opacity={0.55} /> : null}
    </g>
  );
};

/** A simplified artificial unit — used small in beats 3 and 10. */
const FakeUnit: React.FC<{scale?: number; x?: number; y?: number}> = ({scale = 1, x = 0, y = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {[-1, 0, 1].map((i) => (
      <g key={i}>
        <line x1={-190} y1={i * 80} x2={-66} y2={i * 52} stroke={INK} strokeWidth={8} />
        <circle cx={-220} cy={i * 86} r={34} fill={CREAM} stroke={INK} strokeWidth={9} />
        <text x={-220} y={i * 86 + 12} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={32} fill={INK}>{i + 1}</text>
      </g>
    ))}
    <circle cx={0} cy={0} r={76} fill={TEAL} stroke={INK} strokeWidth={11} />
    <text y={13} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={CREAM}>Σ</text>
    <line x1={76} y1={0} x2={196} y2={0} stroke={INK} strokeWidth={11} strokeLinecap="round" />
    <circle cx={222} cy={0} r={30} fill={RED} stroke={INK} strokeWidth={10} />
    <line x1={124} y1={-62} x2={124} y2={62} stroke={GREY} strokeWidth={7} strokeDasharray="10 12" />
  </g>
);

/** The layered network (input → hidden → hidden → output). `lit` 0–1 walks left→right. `back` 0–1 sweeps right→left in red. */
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
          stroke={backLvl(e.ci) > 0.05 ? RED : INK}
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
              <circle cx={c.x} cy={y} r={34} fill={b > 0.1 ? RED : l > 0.1 ? TEAL : CREAM} stroke={INK} strokeWidth={9} />
              <circle cx={c.x} cy={y} r={13} fill={CREAM} opacity={l > 0.1 || b > 0.1 ? 0.9 : 0.4} />
            </g>
          );
        })
      )}
    </g>
  );
};

/** The dog, drawn flat: head, floppy ears, snout. */
const Dog: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse rx={116} ry={90} fill={CREAM} stroke={INK} strokeWidth={10} />
    <path d="M -96 -50 q -34 -62 -6 -84 q 26 -14 46 22 Z" fill={INK} />
    <path d="M 96 -50 q 34 -62 6 -84 q -26 -14 -46 22 Z" fill={INK} />
    <circle cx={-38} cy={-10} r={13} fill={INK} />
    <circle cx={38} cy={-10} r={13} fill={INK} />
    <ellipse cy={44} rx={44} ry={30} fill={PAPER} stroke={INK} strokeWidth={8} />
    <ellipse cy={36} rx={15} ry={11} fill={INK} />
    <path d="M -14 56 q 14 16 28 0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
  </g>
);

/** A computer chip with pins — the machine side of the payoff. */
const Chip: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {[-2, -1, 0, 1, 2].map((i) => (
      <React.Fragment key={i}>
        <line x1={i * 36} y1={-100} x2={i * 36} y2={-72} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <line x1={i * 36} y1={72} x2={i * 36} y2={100} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      </React.Fragment>
    ))}
    <rect x={-100} y={-72} width={200} height={144} rx={18} fill={TEAL} stroke={INK} strokeWidth={11} />
    <rect x={-60} y={-38} width={120} height={76} rx={10} fill={CREAM} stroke={INK} strokeWidth={8} />
    <text y={13} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={42} fill={INK}>NN</text>
  </g>
);

/** A notebook "biology" page. */
const Book: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-160} y={-120} width={320} height={240} rx={16} fill={CREAM} stroke={INK} strokeWidth={11} />
    <line x1={0} y1={-120} x2={0} y2={120} stroke={INK} strokeWidth={8} />
    {[-72, -36, 0, 36, 72].map((ly) => (
      <React.Fragment key={ly}>
        <line x1={-132} y1={ly} x2={-28} y2={ly} stroke={GREY} strokeWidth={6} opacity={0.75} />
        <line x1={28} y1={ly} x2={132} y2={ly} stroke={GREY} strokeWidth={6} opacity={0.75} />
      </React.Fragment>
    ))}
    <text x={-80} y={-90} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={28} fill={INK}>BIOLOGY</text>
  </g>
);

export const Neuro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = (a: number, b: number, easing = Easing.inOut(Easing.cubic)) =>
    interpolate(t, [a, b], [0, 1], {...clamp, easing});
  const bounce = (a: number) => spring({frame: frame - a * fps, fps, config: {damping: 9, stiffness: 140}});
  const inBeat = (from: number, to: number) => t >= from && t < to;
  const blink = frame % 70 < 4;

  // ---- Beat 2: incoming dendrite dots during "takes in signals" (3.9–5.9) ----
  const incoming = inBeat(T.dendrites, T.mcp)
    ? [0, 1, 2].map((i) => {
        const start = T.dendrites + 0.9 + i * 0.45;
        return p(start, start + 1.0, Easing.out(Easing.cubic));
      })
    : [];
  // the spike down the axon fires at "fires" (8.66) and reaches the terminal by "long cable" (9.8)
  const axonPulse = inBeat(T.dendrites, T.mcp) ? interpolate(t, [T.dendrites + 5.57, T.dendrites + 7.4], [0, 1], clamp) : -1;
  const neuronFire = inBeat(T.dendrites, T.mcp) && t >= T.dendrites + 5.57 && t < T.dendrites + 6.2;

  // ---- Beat 4: recipe building block by block ----
  const wIn = inBeat(T.recipe, T.perceptron) ? p(T.recipe + 1.0, T.recipe + 1.6) : 0;
  const sumIn = inBeat(T.recipe, T.perceptron) ? p(T.recipe + 2.2, T.recipe + 2.7) : 0;
  const thrIn = inBeat(T.recipe, T.perceptron) ? p(T.recipe + 3.9, T.recipe + 4.3) : 0;
  const fireAt = T.recipe + 4.5;
  const fired = inBeat(T.recipe, T.perceptron) && t >= fireAt;

  // ---- Beat 5: perceptron dials nudge and settle on the right answer ----
  const dialing = inBeat(T.perceptron, T.noRule);
  const wobble = dialing
    ? Math.sin((Math.max(0, t - T.nudging) * 5.5)) * Math.max(0, 1 - p(T.nudging + 0.3, T.noRule - 0.8)) * 34
    : 0;
  const learned = dialing ? p(T.nudging + 0.5, T.noRule - 0.5, Easing.out(Easing.cubic)) : 0;

  // ---- Beat 7: layers light up left → right ----
  const netLit = inBeat(T.layers, T.backprop) ? p(T.inputLayer - 0.1, T.outputLayer + 0.9) : 0;

  // ---- Beat 8: backprop error sweeps right → left ----
  const back = inBeat(T.backprop, T.loop) ? p(T.trace - 0.2, T.nudgeThem + 0.4) : 0;

  // ---- Beat 9: the dog moves into the network ----
  const dogSlide = inBeat(T.loop, T.payoff) ? p(T.dogSeen, T.dogSeen + 1.3, Easing.out(Easing.cubic)) : 0;
  const verdict = inBeat(T.loop, T.payoff) ? p(T.dogAdjust + 0.2, T.dogAdjust + 0.6) : 0;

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
        {/* ---- BEAT 1: hook — 86 billion neurons ---- */}
        {inBeat(T.hook, T.dendrites) ? (
          <g>
            <g transform={`translate(520 530) scale(${bounce(T.hook + 0.2) * 0.98})`}>
              <RealNeuron scale={1} />
            </g>
            <g opacity={p(T.hook + 1.1, T.hook + 1.6)} transform={`translate(540 870) scale(${bounce(T.hook + 1.1)})`}>
              <rect x={-350} y={-78} width={700} height={156} rx={26} fill={CREAM} stroke={INK} strokeWidth={10} />
              <text y={-2} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={56} fill={RED}>86,000,000,000</text>
              <text y={54} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={30} fill={INK}>neurons</text>
            </g>
            <g transform={`translate(540 1380) scale(${bounce(T.hook + 0.4) * 0.62})`}>
              <NeuronKid blink={blink} showPencil point={0.4} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 2: dendrites → sum → axon ---- */}
        {inBeat(T.dendrites, T.mcp) ? (
          <g>
            <g transform={`translate(500 480) scale(${bounce(T.dendrites) * 1.1})`}>
              <RealNeuron
                incoming={incoming}
                axonPulse={axonPulse}
                fire={neuronFire}
                labels={t >= T.dendrites + 2.4}
              />
            </g>
            <g opacity={p(T.dendrites + 4.9, T.dendrites + 5.4)}>
              <rect x={110} y={950} width={860} height={140} rx={24} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text x={540} y={1005} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={34} fill={INK}>
                IN · DENDRITES&ensp;&ensp;SUM · CELL BODY&ensp;&ensp;OUT · AXON
              </text>
              <text x={540} y={1055} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={28} fill={INK} opacity={0.7}>
                the same three steps, every time
              </text>
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.dendrites + 5.6) * 0.5})`}>
              <NeuronKid blink={blink} showPencil happy point={0.55} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 3: 1943 — McCulloch & Pitts copy it into a recipe ---- */}
        {inBeat(T.mcp, T.recipe) ? (
          <g>
            <g transform={`translate(240 520) scale(${bounce(T.mcp) * 0.45})`}>
              <RealNeuron scale={1} labels={false} />
            </g>
            <g opacity={p(T.mcp + 1.6, T.mcp + 2.2)}>
              <line x1={450} y1={530} x2={575} y2={530} stroke={RED} strokeWidth={11} strokeLinecap="round" />
              <path d="M 575 530 l -32 -22 M 575 530 l -32 22" fill="none" stroke={RED} strokeWidth={11} strokeLinecap="round" />
              <text x={512} y={498} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={32} fill={INK}>COPIED</text>
            </g>
            <g transform={`translate(790 560) scale(${bounce(T.mcp + 2.6) * 0.65})`}>
              <FakeUnit scale={1} />
            </g>
            <g opacity={p(T.mcp + 1.0, T.mcp + 1.5)}>
              <rect x={150} y={860} width={780} height={130} rx={24} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text x={540} y={915} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={42} fill={INK}>
                McCULLOCH + PITTS
              </text>
              <text x={540} y={965} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={30} fill={TEAL}>
                a recipe for a neuron
              </text>
            </g>
            <g transform={`translate(540 1380) scale(${bounce(T.mcp + 0.6) * 0.58})`}>
              <NeuronKid blink={blink} showPencil happy point={0.6} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 4: the recipe, spelled out ---- */}
        {inBeat(T.recipe, T.perceptron) ? (
          <g transform={`translate(110 90) scale(${bounce(T.recipe) * 0.8})`}>
              {/* inputs */}
              {[
                {y: 430, w: 2, label: 'x1'},
                {y: 560, w: 1, label: 'x2'},
                {y: 690, w: 3, label: 'x3'},
              ].map((inp, i) => (
                <g key={inp.label} opacity={p(T.recipe + 0.2 + i * 0.25, T.recipe + 0.5 + i * 0.25)}>
                  <circle cx={190} cy={inp.y} r={48} fill={CREAM} stroke={INK} strokeWidth={10} />
                  <text x={190} y={inp.y + 14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={INK}>{inp.label}</text>
                  <line x1={240} y1={inp.y} x2={610} y2={560} stroke={INK} strokeWidth={4 + inp.w * 3} strokeLinecap="round" />
                  <g opacity={wIn}>
                    <rect x={350} y={inp.y < 560 ? inp.y + 10 : inp.y - 66} width={110} height={56} rx={28} fill={TEAL} stroke={INK} strokeWidth={7} />
                    <text x={405} y={inp.y < 560 ? inp.y + 49 : inp.y - 27} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={32} fill={CREAM}>×{inp.w}</text>
                  </g>
                </g>
              ))}
              {/* sum */}
              <circle cx={610} cy={560} r={116} fill={CREAM} stroke={INK} strokeWidth={11} />
              <text x={610} y={584} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={74} fill={INK}>Σ</text>
              <g opacity={sumIn}>
                <rect x={540} y={690} width={140} height={68} rx={34} fill={INK} />
                <text x={610} y={736} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={CREAM}>= 6</text>
              </g>
              {/* output + threshold gate */}
              <line x1={726} y1={560} x2={858} y2={560} stroke={INK} strokeWidth={11} strokeLinecap="round" />
              <path d="M 858 560 l -28 -20 M 858 560 l -28 20" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
              <g opacity={thrIn}>
                <line x1={892} y1={476} x2={892} y2={644} stroke={GREY} strokeWidth={8} strokeDasharray="12 14" />
                <rect x={770} y={414} width={240} height={58} rx={29} fill={CREAM} stroke={GREY} strokeWidth={7} />
                <text x={890} y={454} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={30} fill={INK}>threshold 4</text>
              </g>
              <g opacity={p(fireAt, fireAt + 0.35)} transform={`translate(930 560) scale(${fired ? 1 : 0.8})`}>
                <rect x={-96} y={-52} width={192} height={104} rx={26} fill={RED} stroke={INK} strokeWidth={10} />
                <text y={16} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={48} fill={CREAM}>FIRE</text>
              </g>
            {/* the arithmetic strip */}
            <g opacity={sumIn}>
              <rect x={80} y={940} width={920} height={150} rx={24} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text x={540} y={995} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={46} fill={INK}>
                1×2 + 1×1 + 1×3 = 6
              </text>
              <text x={540} y={1050} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={36} fill={fired ? RED : INK} opacity={fired ? 1 : 0.5}>
                6 &gt; 4 → fire
              </text>
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 5: 1958 perceptron — nudging the weights ---- */}
        {inBeat(T.perceptron, T.noRule) ? (
          <g>
            <g transform={`translate(540 560) scale(${bounce(T.perceptron) * 0.95})`}>
              <rect x={-330} y={-180} width={660} height={360} rx={30} fill={CREAM} stroke={INK} strokeWidth={11} />
              {[-1, 0, 1].map((i) => (
                <g key={i} transform={`translate(${i * 190} 0)`}>
                  <circle r={82} fill={PAPER} stroke={INK} strokeWidth={10} />
                  {[-40, 0, 40].map((a) => (
                    <line
                      key={a}
                      x1={Math.sin((a * Math.PI) / 180) * 64}
                      y1={-Math.cos((a * Math.PI) / 180) * 64}
                      x2={Math.sin((a * Math.PI) / 180) * 74}
                      y2={-Math.cos((a * Math.PI) / 180) * 74}
                      stroke={GREY}
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                  ))}
                  <g transform={`rotate(${i * 60 + wobble * (i + 1) * 0.5})`}>
                    <line x1={0} y1={-56} x2={0} y2={56} stroke={RED} strokeWidth={12} strokeLinecap="round" />
                    <circle r={18} fill={INK} />
                  </g>
                  <text y={134} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={32} fill={INK}>w{i + 2}</text>
                </g>
              ))}
              <text y={-130} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={30} fill={INK} opacity={0.6}>WEIGHTS — NUDGE THEM</text>
            </g>
            {/* error gauge */}
            <g opacity={p(T.perceptron + 0.4, T.perceptron + 0.9)} transform="translate(540 900)">
              <rect x={-300} y={-46} width={600} height={92} rx={46} fill={CREAM} stroke={INK} strokeWidth={10} />
              <rect x={-288} y={-34} width={Math.max(40, 576 * (1 - 0.85 * learned))} height={68} rx={34} fill={RED} />
              <text x={0} y={13} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={36} fill={INK}>WRONG ANSWERS</text>
            </g>
            <g transform={`translate(540 1400) scale(${bounce(T.perceptron + 0.3) * 0.55})`}>
              <NeuronKid blink={blink} showPencil happy={learned > 0.6} point={0.35} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 6: nobody typed a single rule ---- */}
        {inBeat(T.noRule, T.layers) ? (
          <g>
            <g transform={`translate(540 720) scale(${bounce(T.noRule) * 1.0})`}>
              <rect x={-240} y={-190} width={480} height={380} rx={20} fill={CREAM} stroke={INK} strokeWidth={11} />
              <text y={-220} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={38} fill={INK}>RULES</text>
              {[-110, -50, 10, 70, 130].map((ly) => (
                <line key={ly} x1={-180} y1={ly} x2={180} y2={ly} stroke={GREY} strokeWidth={9} opacity={0.8} />
              ))}
              <path d="M -200 -150 L 200 150 M 200 -150 L -200 150" fill="none" stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={p(T.noRule + 0.15, T.noRule + 0.55)} />
            </g>
            <g opacity={p(T.noRule + 0.7, T.noRule + 1.1)} transform="translate(540 1080)">
              <rect x={-260} y={-52} width={520} height={104} rx={52} fill={INK} />
              <text y={14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={CREAM}>
                0 RULES TYPED
              </text>
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 7: layers ---- */}
        {inBeat(T.layers, T.backprop) ? (
          <g>
            <g transform={`translate(540 650) scale(${bounce(T.layers) * 0.9})`}>
              <NetLayer lit={netLit} />
            </g>
            <g opacity={p(T.inputLayer, T.inputLayer + 0.4)}>
              <Tag x={275} y={930} text="INPUT" fill={INK} />
            </g>
            <g opacity={p(T.hiddenLayer, T.hiddenLayer + 0.4)}>
              <Tag x={540} y={930} text="HIDDEN" fill={TEAL} />
            </g>
            <g opacity={p(T.outputLayer, T.outputLayer + 0.4)}>
              <Tag x={805} y={930} text="OUTPUT" fill={RED} />
            </g>
            <g transform={`translate(540 1330) scale(${bounce(T.layers + 0.4) * 0.55})`}>
              <NeuronKid blink={blink} showPencil thinking point={0.45} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 8: 1986 backprop — trace the error back ---- */}
        {inBeat(T.backprop, T.loop) ? (
          <g>
            <g transform={`translate(540 650) scale(${bounce(T.backprop) * 0.9})`}>
              <NetLayer lit={1} back={back} />
            </g>
            <g opacity={p(T.backprop + 1.2, T.backprop + 1.6)}>
              <line x1={120} y1={950} x2={960} y2={950} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={0.35} />
              <circle cx={960 - 840 * back} cy={950} r={28} fill={RED} stroke={INK} strokeWidth={9} />
              <text x={540} y={1020} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={36} fill={INK}>
                ERROR GOES BACK · WEIGHTS NUDGE
              </text>
            </g>
            <g transform={`translate(540 1380) scale(${bounce(T.backprop + 0.4) * 0.55})`}>
              <NeuronKid blink={blink} showPencil surprised point={0.55} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 9: see a dog, miss, adjust, repeat ---- */}
        {inBeat(T.loop, T.payoff) ? (
          <g>
            <g transform={`translate(540 540) scale(${bounce(T.loop) * 0.82})`}>
              <NetLayer lit={1} />
            </g>
            <g opacity={p(T.dogSeen, T.dogSeen + 0.3)} transform={`translate(${190 + dogSlide * 80} 900) scale(${0.78 + 0.12 * dogSlide})`}>
              <Dog x={0} y={0} />
            </g>
            <g opacity={p(T.dogMiss, T.dogMiss + 0.3)} transform="translate(685 900) rotate(-4)">
              <rect x={-130} y={-60} width={260} height={110} rx={20} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text y={12} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={46} fill={VERDICT_COLOR(verdict)}>
                {verdict < 0.5 ? 'CAT ✗' : 'DOG ✓'}
              </text>
            </g>
            <g opacity={p(T.dogAdjust, T.dogAdjust + 0.3)} transform="translate(540 1120)">
              <rect x={-330} y={-44} width={660} height={88} rx={44} fill={CREAM} stroke={INK} strokeWidth={8} />
              {['SEE', 'MISS', 'ADJUST', 'REPEAT'].map((w, i) => (
                <text
                  key={w}
                  x={-240 + i * 160}
                  y={12}
                  textAnchor="middle"
                  fontFamily={theme.fonts.sans}
                  fontWeight={900}
                  fontSize={30}
                  fill={i <= (verdict < 0.5 ? 1 : 3) ? RED : INK}
                  opacity={i <= (verdict < 0.5 ? 1 : 3) ? 1 : 0.45}
                >
                  {w}
                </text>
              ))}
            </g>
            <g transform={`translate(540 1420) scale(${bounce(T.loop + 0.3) * 0.5})`}>
              <NeuronKid blink={blink} showPencil happy={verdict > 0.5} point={0.5} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 10: it's a loose borrowing, not a copy ---- */}
        {inBeat(T.payoff, T.turned) ? (
          <g>
            <g transform={`translate(260 650) scale(${bounce(T.payoff) * 0.62})`}>
              <RealNeuron scale={1} labels={false} />
            </g>
            <g transform={`translate(760 660) scale(${bounce(T.payoff + 0.3) * 0.72})`}>
              <FakeUnit scale={1} />
            </g>
            <g opacity={p(T.payoff + 0.6, T.payoff + 1.0)} transform={`translate(540 650) scale(${bounce(T.payoff + 0.6)})`}>
              <text y={26} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={140} fill={RED}>≠</text>
            </g>
            <g opacity={p(T.payoff + 0.5, T.payoff + 1.0)}>
              <Tag x={240} y={1010} text="A REAL CELL" fill={INK} />
              <Tag x={790} y={1010} text="A SMALL FUNCTION" fill={TEAL} />
            </g>
            <g opacity={p(T.payoff + 1.1, T.payoff + 1.5)} transform="translate(540 1130)">
              <rect x={-280} y={-50} width={560} height={100} rx={50} fill={INK} />
              <text y={13} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={38} fill={CREAM}>
                BORROWED, NOT COPIED
              </text>
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 11: payoff — biology → a recipe a computer can run ---- */}
        {inBeat(T.turned, 99) ? (
          <g>
            <g opacity={p(T.turned + 0.1, T.turned + 0.6)} transform={`translate(240 600) scale(${bounce(T.turned) * 0.85})`}>
              <Book x={0} y={0} />
              <g transform="translate(0 26) scale(0.52)">
                <RealNeuron scale={0.9} incoming={[0.55, 0, 0]} />
              </g>
            </g>
            <g opacity={p(T.turned + 0.8, T.turned + 1.3)}>
              <line x1={420} y1={600} x2={650} y2={600} stroke={RED} strokeWidth={12} strokeLinecap="round" />
              <path d="M 650 600 l -34 -24 M 650 600 l -34 24" fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" />
              <text x={535} y={560} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={28} fill={INK}>weigh · add · fire</text>
            </g>
            <g opacity={p(T.turned + 1.4, T.turned + 1.9)} transform={`translate(830 600) scale(${bounce(T.turned + 1.4) * 0.95})`}>
              <Chip x={0} y={0} />
            </g>
            <g opacity={p(T.turned + 1.6, T.turned + 2.1)} transform="translate(540 950)">
              <rect x={-340} y={-64} width={680} height={128} rx={26} fill={CREAM} stroke={INK} strokeWidth={9} />
              <text y={-4} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={INK}>
                a biology fact, turned into
              </text>
              <text y={44} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={RED}>
                a recipe a computer can run
              </text>
            </g>
            <g transform={`translate(540 1380) scale(${bounce(T.turned + 0.5) * 0.62})`}>
              <NeuronKid blink={blink} showPencil happy point={0.7} />
            </g>
          </g>
        ) : null}
      </svg>

      {/* ---------- beat titles ---------- */}
      <Title from={T.hook} to={T.dendrites} size={74}>86 BILLION<br />NEURONS</Title>
      <Title from={T.dendrites} to={T.mcp} size={70}>RECEIVE · ADD UP<br />· FIRE</Title>
      <Title from={T.mcp} to={T.recipe} size={70}>1943 · A<br />RECIPE</Title>
      <Title from={T.recipe} to={T.perceptron} size={70}>THE RECIPE,<br />SPELLED OUT</Title>
      <Title from={T.perceptron} to={T.noRule} size={70}>1958 · THE<br />PERCEPTRON</Title>
      <Title from={T.noRule} to={T.layers} size={70}>NOBODY TYPED<br />A RULE</Title>
      <Title from={T.layers} to={T.backprop} size={70}>STACKED IN<br />LAYERS</Title>
      <Title from={T.backprop} to={T.loop} size={70}>1986 · BACK<br />PROPAGATION</Title>
      <Title from={T.loop} to={T.payoff} size={64}>SEE · MISS · ADJUST<br />· REPEAT</Title>
      <Title from={T.payoff} to={T.turned} size={70}>A LOOSE<br />BORROWING</Title>
      <Title from={T.turned} to={99} size={70}>BIOLOGY →<br />A RECIPE</Title>

      {narration.audio ? <Audio src={staticFile(narration.audio)} /> : null}
      <SfxCue at={Math.round(T.hook * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.dendrites * FPS)} name="whoosh" volume={0.4} />
      <SfxCue at={Math.round(T.mcp * FPS)} name="ding" volume={0.45} />
      <SfxCue at={Math.round(T.recipe * FPS)} name="tick" volume={0.4} />
      <SfxCue at={Math.round(T.perceptron * FPS)} name="pop" volume={0.45} />
      <SfxCue at={Math.round(T.noRule * FPS)} name="bass-hit" volume={0.4} />
      <SfxCue at={Math.round(T.layers * FPS)} name="shimmer" volume={0.4} />
      <SfxCue at={Math.round(T.backprop * FPS)} name="whoosh" volume={0.45} />
      <SfxCue at={Math.round(T.loop * FPS)} name="pop" volume={0.4} />
      <SfxCue at={Math.round(T.payoff * FPS)} name="tick" volume={0.35} />
      <SfxCue at={Math.round(T.turned * FPS)} name="riser" volume={0.4} />

      <KaraokeCaption words={narration.words} bottom={230} textSize={56} highlightColor={RED} baseColor={CREAM} textShadow="0 4px 0 #2b2320, 0 0 18px rgba(43,35,32,0.55)" />
    </AbsoluteFill>
  );
};

/** CAT is wrong (red), DOG is right (teal). */
const VERDICT_COLOR = (v: number) => (v < 0.5 ? RED : TEAL);

export default Neuro;
