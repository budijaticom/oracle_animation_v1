/** Flat typewriter keycap rows for the keyboard video. Drawn around the flow of
 *  the Stage column; each row is a flex of hard-shadowed keycaps. */
import React from 'react';
import {MONO} from '../../components/primitives/KineticKit';
import {manual} from './style';
import {cssGradient, textGradient} from '../../styles/gradient';

type Tone = 'ink' | 'accent' | 'dim';

type KeySpec = {label: string; tone?: Tone};

const Key: React.FC<{label: string; tone?: Tone; w?: number; h?: number; fontSize?: number}> = ({
  label,
  tone = 'ink',
  w = 60,
  h = 66,
  fontSize = 30,
}) => {
  const accent = tone === 'accent';
  const dim = tone === 'dim';
  return (
    <div
      style={{
        width: w,
        height: h,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: cssGradient(accent ? manual.accent : dim ? 'transparent' : manual.card),
        ...textGradient(accent ? manual.paper : manual.ink),
        border: `4px solid ${dim ? manual.inkSoft : manual.ink}`,
        borderRadius: 10,
        boxShadow: dim ? 'none' : `4px 4px 0 ${manual.ink}`,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize,
        opacity: dim ? 0.6 : 1,
      }}
    >
      {label}
    </div>
  );
};

export const KeyRow: React.FC<{keys: KeySpec[]; w?: number; h?: number; fontSize?: number}> = ({
  keys,
  w = 60,
  h = 66,
  fontSize = 30,
}) => (
  <div style={{display: 'flex', gap: 8}}>
    {keys.map((k, i) => (
      <Key key={i} label={k.label} tone={k.tone} w={w} h={h} fontSize={fontSize} />
    ))}
  </div>
);

/** Two keycap rows, the alphabet A–Z in order. */
export const AlphabetKeys: React.FC = () => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 34}}>
    <KeyRow keys={'ABCDEFGHIJKLM'.split('').map((label) => ({label}))} w={50} h={58} fontSize={24} />
    <KeyRow keys={'NOPQRSTUVWXYZ'.split('').map((label) => ({label}))} w={50} h={58} fontSize={24} />
  </div>
);

/** One keycap row: the QWERTY top row Q…P. */
export const QwertyKeys: React.FC = () => (
  <div style={{marginTop: 34}}>
    <KeyRow keys={['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((label) => ({label}))} w={62} h={68} fontSize={30} />
  </div>
);

/** Dvorak letter rows: the A O E U I / D H T N S home row in accent, the rest dimmed. */
export const DvorakHomeRow: React.FC = () => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 34}}>
    <KeyRow
      keys={["'", ',', '.', 'P', 'Y', 'F', 'G', 'C', 'R', 'L'].map((label) => ({label, tone: 'dim' as const}))}
      w={62}
      h={60}
      fontSize={28}
    />
    <KeyRow
      keys={['A', 'O', 'E', 'U', 'I', 'D', 'H', 'T', 'N', 'S'].map((label) => ({label, tone: 'accent' as const}))}
      w={62}
      h={72}
      fontSize={32}
    />
    <KeyRow
      keys={[';', 'Q', 'J', 'K', 'X', 'B', 'M', 'W', 'V', 'Z'].map((label) => ({label, tone: 'dim' as const}))}
      w={62}
      h={60}
      fontSize={28}
    />
    <div
      style={{
        fontFamily: MONO,
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: '0.12em',
        ...textGradient(manual.inkSoft),
        textTransform: 'uppercase',
        marginTop: 6,
      }}
    >
      home row → a o e u i / d h t n s
    </div>
  </div>
);
