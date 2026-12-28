import React from 'react';
import {theme} from '../../theme';

/** Mid-century "technical manual" palette shared by the crypto video + rig. */
export const CRYPTO = {
  ink: '#16283a', // deep slate ink (not pure black)
  inkSoft: 'rgba(22,40,58,0.6)',
  paper: '#e8ece6', // cool pale paper
  grid: 'rgba(22,40,58,0.08)',
  navy: '#16283a',
  blue: '#2b5d8a', // technical blue (public key)
  blueDark: '#1f4463',
  ochre: '#e2a13b', // brass key (amber, the accent)
  ochreDark: '#b87f22',
  cream: '#f7f1e1',
  vermilion: '#c94f38', // stamp / cross
  wood: '#a06a3b',
  woodDark: '#7a4e28',
  leather: '#d9c39a',
  lamp: '#f4e0a6',
  // CryptoKid
  skin: '#f0c49a',
  skinShade: '#d9a878',
  cap: '#16283a',
  capBand: '#2b5d8a',
  jacket: '#2b5d8a',
  jacketShade: '#214b70',
  cheek: '#e8a58f',
};

type Props = {
  /** Soft blink lines instead of eyes. */
  blink?: boolean;
  /** Happy face: upturned mouth + cheeks. */
  happy?: boolean;
  /** Surprised face: wide eyes, small o mouth. */
  surprised?: boolean;
  /** Hold a big amber key up in the right hand. */
  showKey?: boolean;
  /** Raise the left arm to wave/point (0 down, 1 up). */
  point?: number;
};

/**
 * A flat cartoon "cryptography kid" — a messenger with a flat cap who holds a
 * big brass key. Big head, thick ink, flat fills, mid-century technical-manual
 * look. The carrying object of the crypto video is the key he holds. Reusable
 * brand asset, same knob pattern as Worker / TabbyCat (blink / happy / …).
 */
export const CryptoKid: React.FC<Props> = ({
  blink,
  happy,
  surprised,
  showKey = true,
  point = 0,
}) => {
  const m = CRYPTO;
  // mouth by expression
  const mouth = surprised
    ? 'M -10 62 q 10 18 20 0 Z'
    : happy
      ? 'M -26 58 q 26 32 52 0'
      : 'M -24 62 q 24 20 48 0';
  const eye = (x: number) =>
    blink ? (
      <path key={x} d={`M ${x - 18} -4 q 18 12 36 0`} fill="none" stroke={m.ink} strokeWidth={9} strokeLinecap="round" />
    ) : (
      <g key={x} transform={`translate(${x} -4)`}>
        <ellipse rx={surprised ? 18 : 16} ry={surprised ? 20 : 16} fill="#fff" stroke={m.ink} strokeWidth={7} />
        <circle cy={surprised ? 2 : 3} r={surprised ? 9 : 9} fill={m.ink} />
      </g>
    );
  const brow = surprised
    ? 'M -60 -44 l 30 -8 M 30 -52 l 30 8'
    : happy
      ? 'M -58 -38 l 30 -8 M 28 -46 l 30 8'
      : 'M -58 -40 l 30 -6 M 28 -46 l 30 6';

  return (
    <g>
      {/* ---- body ---- */}
      {/* torso (jacket) */}
      <path
        d="M -88 44 q -12 130 6 214 q 82 30 160 0 q 18 -84 6 -214 Z"
        fill={m.jacket}
        stroke={m.ink}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      {/* collar */}
      <path d="M -30 44 q 30 26 60 0" fill={m.jacketShade} stroke={m.ink} strokeWidth={7} strokeLinecap="round" />
      {/* jacket button line */}
      <line x1={0} y1={80} x2={0} y2={240} stroke={m.jacketShade} strokeWidth={8} />

      {/* left arm — down, or raised to point/wave */}
      <g transform={`rotate(${-40 * point} -84 70)`}>
        <path d="M -84 74 q -30 80 -16 150" fill="none" stroke={m.ink} strokeWidth={60} strokeLinecap="round" />
        <path d="M -84 74 q -30 80 -16 150" fill="none" stroke={m.jacket} strokeWidth={44} strokeLinecap="round" />
        <circle cx={-104} cy={224} r={28} fill={m.skin} stroke={m.ink} strokeWidth={9} />
      </g>

      {/* right arm — raised, holding the key */}
      <g>
        <path d="M 84 74 q 38 60 34 140" fill="none" stroke={m.ink} strokeWidth={60} strokeLinecap="round" />
        <path d="M 84 74 q 38 60 34 140" fill="none" stroke={m.jacket} strokeWidth={44} strokeLinecap="round" />
        <circle cx={118} cy={214} r={28} fill={m.skin} stroke={m.ink} strokeWidth={9} />
        {showKey ? (
          <g transform="translate(150 190) rotate(-18)">
            {/* big brass key */}
            <rect x={-16} y={-96} width={32} height={150} rx={14} fill={m.ochre} stroke={m.ink} strokeWidth={9} />
            <circle cx={0} cy={-96} r={44} fill="none" stroke={m.ink} strokeWidth={9} />
            <circle cx={0} cy={-96} r={44} fill={m.ochre} opacity={0.92} />
            <circle cx={0} cy={-96} r={20} fill={m.paper} stroke={m.ink} strokeWidth={7} />
            <rect x={-10} y={44} width={20} height={18} fill={m.ochre} stroke={m.ink} strokeWidth={7} />
            <rect x={-10} y={62} width={30} height={16} fill={m.ochre} stroke={m.ink} strokeWidth={7} />
          </g>
        ) : null}
      </g>

      {/* ---- head ---- */}
      <g transform="translate(0 -18)">
        {/* neck */}
        <rect x={-24} y={34} width={48} height={40} fill={m.skinShade} stroke={m.ink} strokeWidth={9} />
        {/* ears */}
        <circle cx={-96} cy={-14} r={18} fill={m.skin} stroke={m.ink} strokeWidth={9} />
        <circle cx={96} cy={-14} r={18} fill={m.skin} stroke={m.ink} strokeWidth={9} />
        {/* head */}
        <ellipse rx={96} ry={88} fill={m.skin} stroke={m.ink} strokeWidth={10} />
        {/* flat cap */}
        <path d="M -96 -30 q -8 -84 96 -88 q 96 4 96 88 q -100 -44 -192 0 Z" fill={m.cap} stroke={m.ink} strokeWidth={9} strokeLinejoin="round" />
        <path d="M -96 -30 q 96 -40 192 0" fill="none" stroke={m.capBand} strokeWidth={10} />
        <line x1={0} y1={-118} x2={0} y2={-88} stroke={m.capBand} strokeWidth={9} />
        {/* brows */}
        <path d={brow} fill="none" stroke={m.ink} strokeWidth={10} strokeLinecap="round" />
        {/* eyes */}
        {eye(-38)}
        {eye(38)}
        {/* nose */}
        <path d="M 0 6 q 11 12 0 22" fill="none" stroke={m.ink} strokeWidth={8} strokeLinecap="round" />
        {/* mouth */}
        <path d={mouth} fill={surprised ? m.ink : 'none'} stroke={m.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        {/* cheeks when happy */}
        {happy ? (
          <>
            <circle cx={-64} cy={40} r={12} fill={m.cheek} opacity={0.7} />
            <circle cx={64} cy={40} r={12} fill={m.cheek} opacity={0.7} />
          </>
        ) : null}
      </g>
    </g>
  );
};

export default CryptoKid;
