import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Beat, KineticPalette, KineticSfx} from '../components/primitives/KineticKit';
import {stamp, springAt, MONO} from '../components/primitives/KineticKit';
import {theme} from '../theme';

/**
 * "AI can make mistakes — know your fundamentals" — 90s vertical explainer.
 * 1080x1920 @ 30fps, 2700 frames (84.2s of VO + a 6s hold on the end card).
 *
 * Design reference: 1970s technical-report / risograph print. Cream paper,
 * black ink, ONE accent (signal red), hard offset shadows, mono figure
 * labels. One concrete, checkable example — a train average-speed question the
 * AI answers "90 km/h" (correct is 40) — walks through "AI answer → you
 * verify → fundamentals as the ruler".
 *
 * The 18 beats below are DATA: each is a small body layout (head / lines /
 * rows / card / stamp, or a `custom` block for bespoke visuals). The `Kinetic`
 * renderer in KineticKit turns this array into the composition. New videos in
 * this style are authored as data like this, not as N hand-written scenes.
 */

export const risograph: KineticPalette = {
  paper: '#f2ead8',
  card: '#f8f1e2',
  ink: '#1a1712',
  accent: '#d93a2b',
  accentBright: '#ff5b3c',
  inkSoft: 'rgba(26,23,18,0.55)',
  sans: theme.fonts.sans,
};

/* ------------------------------ Custom visuals ----------------------------- */
/* The four beats that need bespoke SVG/geometry. Each is a tiny component. */

const AnswerCard: React.FC<{p: KineticPalette}> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sPanel = springAt(frame, fps, 0, 14, 250);
  return (
    <div style={{position: 'relative'}}>
      <div
        style={{
          position: 'relative',
          marginTop: 34,
          background: p.ink,
          color: p.paper,
          border: `4px solid ${p.ink}`,
          boxShadow: `14px 14px 0 ${p.accent}`,
          padding: '34px 40px 38px',
          transform: 'rotate(-0.7deg)',
          ...stamp(sPanel, 'left center'),
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: '0.12em', opacity: 0.7}}>
          <span>AI — ANSWER</span>
          <span>4 SECONDS</span>
        </div>
        <div style={{position: 'relative', display: 'inline-block', marginTop: 14, fontFamily: p.sans}}>
          <span style={{fontSize: 196, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 0.9}}>90</span>
          <span style={{fontSize: 96, letterSpacing: '-0.03em'}}> km/h</span>
          <span style={{position: 'absolute', left: -12, right: -12, top: '50%', height: 20, background: p.accent, transformOrigin: 'left center', transform: `rotate(-2deg) scaleX(${springAt(frame, fps, 30, 11, 280)})`}} />
        </div>
        <div style={{marginTop: 6, fontFamily: MONO, fontSize: 30, fontWeight: 700, color: p.accentBright}}>
          — delivered completely sure.
        </div>
      </div>
    </div>
  );
};

const MailCard: React.FC<{p: KineticPalette}> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sMail = springAt(frame, fps, 0, 14, 250);
  const sBlank = springAt(frame, fps, 34, 13, 250);
  const sStamp = springAt(frame, fps, 70, 11, 280);
  return (
    <div
      style={{
        position: 'relative',
        background: p.card,
        border: `4px solid ${p.ink}`,
        boxShadow: `12px 12px 0 ${p.ink}`,
        padding: '24px 32px 26px',
        transform: 'rotate(-0.6deg)',
        ...stamp(sMail, 'left center'),
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: '0.1em', color: p.inkSoft}}>
        <span>TO: CLIENT</span>
        <span>DRAFT</span>
      </div>
      <div style={{fontSize: 72, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 12, fontFamily: p.sans}}>
        Average speed: 90 km/h
      </div>
      <div
        style={{
          marginTop: 20,
          border: `4px dashed ${p.ink}`,
          padding: '16px 20px 14px',
          fontSize: 30,
          fontWeight: 700,
          color: p.inkSoft,
          ...stamp(sBlank, 'left center'),
        }}
      >
        HOW DID IT GET THERE? <span style={{color: p.accent}}>— blank</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '48%',
          transform: `translate(-50%, -50%) rotate(-7deg) scale(${interpolate(sStamp, [0, 1], [1.35, 1])})`,
          border: `10px solid ${p.accent}`,
          background: p.paper,
          color: p.accent,
          fontWeight: 800,
          fontSize: 132,
          lineHeight: 1,
          letterSpacing: '-0.02em',
          padding: '8px 26px 14px',
          whiteSpace: 'nowrap',
          boxShadow: `10px 10px 0 ${p.ink}`,
          opacity: frame >= 70 ? 1 : 0,
          fontFamily: p.sans,
        }}
      >
        DON'T SEND IT.
      </div>
    </div>
  );
};

const OrgChart: React.FC<{p: KineticPalette}> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sYou = springAt(frame, fps, 0, 13, 250);
  const sAi = springAt(frame, fps, 36, 13, 250);
  const sStamp = springAt(frame, fps, 78, 11, 280);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 30}}>
      <div
        style={{
          background: p.accent,
          color: p.paper,
          border: `4px solid ${p.ink}`,
          boxShadow: `9px 9px 0 ${p.ink}`,
          padding: '16px 34px 12px',
          ...stamp(sYou, 'center center'),
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: '0.12em', opacity: 0.85}}>YOU</div>
        <div style={{fontSize: 64, fontWeight: 800, letterSpacing: '-0.03em', whiteSpace: 'nowrap', fontFamily: p.sans}}>IN CHARGE</div>
      </div>
      <svg viewBox="0 0 40 90" style={{width: 40, height: 90}}>
        <line x1="20" y1="0" x2="20" y2="90" stroke={p.ink} strokeWidth="6" />
      </svg>
      <div
        style={{
          position: 'relative',
          background: p.card,
          border: `4px solid ${p.ink}`,
          boxShadow: `9px 9px 0 ${p.ink}`,
          padding: '16px 34px 12px',
          ...stamp(sAi, 'center center'),
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: '0.12em', color: p.inkSoft}}>AI</div>
        <div style={{fontSize: 64, fontWeight: 800, letterSpacing: '-0.03em', whiteSpace: 'nowrap', fontFamily: p.sans}}>FAST ASSISTANT</div>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) rotate(-5deg) scale(${interpolate(sStamp, [0, 1], [1.3, 1])})`,
            border: `8px solid ${p.accent}`,
            background: p.paper,
            color: p.accent,
            fontWeight: 800,
            fontSize: 66,
            lineHeight: 1,
            padding: '6px 18px 10px',
            whiteSpace: 'nowrap',
            opacity: frame >= 78 ? 1 : 0,
            fontFamily: p.sans,
          }}
        >
          NOT THE BOSS.
        </div>
      </div>
    </div>
  );
};

const RulerChip: React.FC<{p: KineticPalette}> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const off = interpolate(frame, [10, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: undefined as never});
  const ruler = springAt(frame, fps, 4, 14, 240);
  const s3 = springAt(frame, fps, 62, 11, 280);
  return (
    <div style={{position: 'relative', marginTop: 36}}>
      <div style={{position: 'relative', height: 180, opacity: ruler > 0 ? 1 : 0}}>
        <div style={{position: 'absolute', left: 0, right: 120, top: 78, height: 84, background: p.card, border: `5px solid ${p.ink}`, overflow: 'hidden'}}>
          {Array.from({length: 15}, (_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 20 + i * 52,
                top: 0,
                width: 4,
                height: i % 5 === 0 ? 84 : 42,
                background: p.ink,
              }}
            />
          ))}
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 40,
            width: 180,
            height: 140,
            background: p.accent,
            color: p.paper,
            fontWeight: 800,
            fontSize: 64,
            letterSpacing: '-0.04em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateX(${off * 820}px) rotate(${off * 30}deg)`,
            boxShadow: `8px 8px 0 ${p.ink}`,
            fontFamily: p.sans,
          }}
        >
          90
        </div>
      </div>
      <div style={{fontSize: 120, fontWeight: 800, letterSpacing: '-0.05em', color: p.accent, marginTop: 26, ...stamp(s3, 'left center'), fontFamily: p.sans}}>
        YOU NOTICE.
      </div>
    </div>
  );
};

/* --------------------------------- The beats -------------------------------- */

export const beats: Beat[] = [
  {
    start: 0,
    end: 7,
    label: 'An AI answer',
    no: '01 / 18',
    body: [
      {kind: 'kicker', text: "A train covers 60 km in 1.5 hours.", badge: 'Q', instant: true, mb: 20},
      {kind: 'head', text: "What's its average speed?", instant: true, size: 66},
      {kind: 'custom', render: <AnswerCard p={risograph} />},
      {kind: 'stamp', at: 30, text: 'WRONG', top: 856, left: 60, accent: true, size: 112, rotate: -3},
      {kind: 'stamp', at: 150, text: 'SOUNDS SURE ✓', top: 1150, left: 560, mono: true, showAt: 150},
    ],
  },
  {
    start: 7,
    end: 14.5,
    label: 'Verify the working',
    no: '02 / 18',
    body: [
      {kind: 'head', text: 'Average speed = distance ÷ time', at: 0, size: 58},
      {kind: 'card', at: 30, head: ['THE MATH, BY HAND:', ''], big: {value: '60 ÷ 1.5'}, foot: 'the check: 40 × 1.5 = 60 ✓'},
      {kind: 'head', text: '90 × 1.5 = 135 km. Not 60.', at: 140, size: 56, accent: true, mt: 36},
    ],
  },
  {
    start: 14.5,
    end: 19,
    label: 'Why it slips through',
    no: '03 / 18',
    body: [
      {kind: 'lines', items: [
        {text: "IT WASN'T", at: 0, size: 84},
        {text: 'LYING.', at: 30, size: 150, accent: true},
        {text: 'It predicted what a', at: 58, size: 70},
        {text: 'confident answer', at: 58, size: 70, accent: true},
        {text: 'looks like.', at: 58, size: 70},
      ]},
    ],
  },
  {
    start: 19,
    end: 21.5,
    label: 'The trap',
    no: '04 / 18',
    body: [
      {kind: 'lines', items: [
        {text: 'WRONG CAN BE', at: 0, size: 84},
        {text: 'PERFECTLY', at: 14, size: 116, accent: true},
        {text: 'SPELLED.', at: 14, size: 116, accent: true},
      ]},
    ],
  },
  {
    start: 21.5,
    end: 25,
    label: 'Why it gets past us',
    no: '05 / 18',
    body: [
      {kind: 'lines', items: [
        {text: 'THE SMOOTHER', at: 0, size: 84},
        {text: 'IT SOUNDS', at: 12, size: 84},
        {text: 'WE CHECK.', at: 40, size: 130, accent: true},
      ]},
    ],
  },
  {
    start: 25,
    end: 30,
    label: 'What you actually carry',
    no: '06 / 18',
    body: [
      {kind: 'lines', items: [
        {text: "THAT'S WHAT", at: 0, size: 84},
        {text: 'FUNDAMENTALS', at: 16, size: 150, accent: true},
        {text: 'ARE FOR.', at: 40, size: 84},
        {text: 'They\u2019re the ruler you carry in your head.', at: 66, size: 58},
      ]},
    ],
  },
  {
    start: 30,
    end: 35,
    label: 'Run it past the ruler',
    no: '07 / 18',
    body: [
      {kind: 'head', text: 'Before you trust it, ask the three:', at: 0, size: 66},
      {kind: 'rows', rows: [
        {no: '01', label: 'Is that speed reasonable?', at: 30},
        {no: '02', label: 'Is that total in the right ballpark?', at: 72},
        {no: '03', label: "What doesn't add up?", at: 114},
      ]},
    ],
  },
  {
    start: 35,
    end: 39,
    label: 'When it falls off',
    no: '08 / 18',
    body: [
      {kind: 'lines', items: [
        {text: 'WHEN IT FALLS OFF', at: 0, size: 96},
        {text: 'THE RULER', at: 20, size: 96},
      ]},
      {kind: 'custom', render: <RulerChip p={risograph} />},
    ],
  },
  {
    start: 39,
    end: 43.5,
    label: 'Without the ruler',
    no: '09 / 18',
    body: [
      {kind: 'lines', items: [
        {text: "Without it, you're just", at: 0, size: 72},
        {text: 'READING NEAT', at: 24, size: 108},
        {text: 'HANDWRITING', at: 24, size: 108},
        {text: 'AND', at: 50, size: 96},
        {text: 'HOPING.', at: 84, size: 168, accent: true},
      ]},
    ],
  },
  {
    start: 43.5,
    end: 48.5,
    label: 'The split',
    no: '10 / 18',
    body: [
      {kind: 'head', text: "Don't hand over your whole job.", at: 0, size: 72},
      {kind: 'head', text: 'HAND OVER THE DRAFT.', at: 20, size: 120, accent: true},
      {kind: 'rows', rows: [
        {label: 'AI: the typing, the sorting', at: 44},
        {label: 'YOU: the checking, the thinking', at: 68},
      ]},
      {kind: 'head', text: 'and signing your name.', at: 92, size: 64, accent: true},
    ],
  },
  {
    start: 48.5,
    end: 54,
    label: 'Still your job',
    no: '11 / 18',
    body: [
      {kind: 'head', text: 'YOU STILL', at: 0, size: 84},
      {kind: 'rows', noColor: false, rows: [
        {label: 'ASK THE QUESTION', at: 0},
        {label: 'CHECK THE WORK', at: 49},
        {label: 'SIGN YOUR NAME', at: 83},
      ]},
    ],
  },
  {
    start: 54,
    end: 59.5,
    label: 'The check',
    no: '12 / 18',
    body: [
      {kind: 'head', text: 'The three-step check:', at: 0, size: 66},
      {kind: 'rows', rows: [
        {no: '01', label: 'ASK FOR THE WORKING', at: 0},
        {no: '02', label: 'TEST IT AGAINST WHAT YOU KNOW', at: 42},
        {no: '03', label: 'THEN OWN THE RESULT', at: 95},
      ]},
    ],
  },
  {
    start: 59.5,
    end: 65.5,
    label: 'The gate',
    no: '13 / 18',
    body: [{kind: 'custom', render: <MailCard p={risograph} />}],
  },
  {
    start: 65.5,
    end: 69.5,
    label: 'The role',
    no: '14 / 18',
    body: [
      {kind: 'head', text: 'Use AI as a fast assistant', at: 0, size: 62},
      {kind: 'custom', render: <OrgChart p={risograph} />},
    ],
  },
  {
    start: 69.5,
    end: 73.5,
    label: 'The real goal',
    no: '15 / 18',
    body: [
      {kind: 'lines', items: [
        {text: "THE GOAL ISN'T TO USE IT LESS.", at: 0, size: 88, dimAt: 22, strike: [8, 22]},
        {text: "IT'S TO KNOW", at: 22, size: 104, accent: true, underline: [30, 44]},
        {text: "WHEN IT'S WRONG.", at: 56, size: 104, accent: true},
      ]},
    ],
  },
  {
    start: 73.5,
    end: 77.5,
    label: 'Before you paste',
    no: '16 / 18',
    body: [
      {kind: 'head', text: 'Before you paste,', at: 0, size: 72},
      {kind: 'head', text: 'PAUSE.', at: 40, size: 190, accent: true},
      {kind: 'head', text: 'Can you check it?', at: 118, size: 72},
      {kind: 'head', text: 'If not — learn that first.', at: 142, size: 44},
    ],
  },
  {
    start: 77.5,
    end: 80.5,
    label: 'The bottom line',
    no: '17 / 18',
    body: [
      {kind: 'head', text: 'THE BOTTOM LINE', at: 0, size: 84},
      {kind: 'lines', items: [
        {text: 'THE JUDGMENT', at: 14, size: 118, accent: true, underline: [46, 60]},
        {text: 'IS YOURS.', at: 34, size: 84},
      ]},
    ],
  },
  {
    start: 80.5,
    end: 90,
    label: 'Save this',
    no: '18 / 18',
    body: [
      {kind: 'head', text: 'For the next answer that sounds perfect:', at: 0, size: 72},
      {kind: 'rows', rows: [
        {no: '✓', label: 'CAN YOU CHECK IT?', at: 6},
        {no: '✓', label: 'IF NOT, LEARN THAT FIRST', at: 30},
        {no: '✓', label: 'THE JUDGMENT IS YOURS', at: 60},
      ]},
    ],
  },
];

export const sfx: KineticSfx[] = [
  {at: 0, name: 'bass-hit', volume: 0.5},
  {at: 2, name: 'pop', volume: 0.42},
  {at: 4.6, name: 'bass-hit', volume: 0.44},
  {at: 7, name: 'whoosh', volume: 0.36},
  {at: 12.9, name: 'ding', volume: 0.4},
  {at: 14.5, name: 'whoosh', volume: 0.34},
  {at: 15.5, name: 'bass-hit', volume: 0.46},
  {at: 19, name: 'whoosh', volume: 0.34},
  {at: 19.4, name: 'bass-hit', volume: 0.44},
  {at: 21.5, name: 'whoosh', volume: 0.34},
  {at: 25, name: 'whoosh', volume: 0.36},
  {at: 25.5, name: 'bass-hit', volume: 0.46},
  {at: 30, name: 'whoosh', volume: 0.36},
  {at: 30.5, name: 'bass-hit', volume: 0.46},
  {at: 33.4, name: 'tick', volume: 0.4},
  {at: 35, name: 'whoosh', volume: 0.34},
  {at: 37.8, name: 'pop', volume: 0.44},
  {at: 39, name: 'whoosh', volume: 0.34},
  {at: 41.7, name: 'ding', volume: 0.42},
  {at: 43.5, name: 'whoosh', volume: 0.36},
  {at: 44.7, name: 'bass-hit', volume: 0.46},
  {at: 46.8, name: 'pop', volume: 0.44},
  {at: 48.5, name: 'whoosh', volume: 0.34},
  {at: 50, name: 'tick', volume: 0.4},
  {at: 54, name: 'whoosh', volume: 0.34},
  {at: 55.9, name: 'pop', volume: 0.42},
  {at: 59.5, name: 'whoosh', volume: 0.34},
  {at: 61.3, name: 'bass-hit', volume: 0.46},
  {at: 65.5, name: 'whoosh', volume: 0.34},
  {at: 66.5, name: 'bass-hit', volume: 0.48},
  {at: 69.9, name: 'tick', volume: 0.4},
  {at: 71, name: 'bass-hit', volume: 0.46},
  {at: 73.6, name: 'tick', volume: 0.4},
  {at: 76.7, name: 'bass-hit', volume: 0.5},
  {at: 78.7, name: 'bass-hit', volume: 0.46},
  {at: 80.7, name: 'riser', volume: 0.44},
  {at: 82.5, name: 'bass-hit', volume: 0.5},
  {at: 84.5, name: 'ding', volume: 0.4},
];
