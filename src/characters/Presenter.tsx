import React from 'react';
import {fillFor, type ShadeMode} from '../styles/gradient';

type Props = {
  /** Mouth opening 0..1. Drive it from the narration for lip movement. */
  open?: number;
  mood?: 'calm' | 'confused' | 'shock';
  /** Grey faceless version: a face that has not been generated yet. */
  blank?: boolean;
  blink?: boolean;
  /** Gradient shading by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

/** An invented adult speaker, flat style, origin at the chin, about 800 px tall. */
export const Presenter: React.FC<Props> = ({open = 0, mood = 'calm', blank, blink, shade = 'gradient'}) => {
  const skin = blank ? '#cfd4e6' : '#dca074';
  const hair = blank ? '#9aa1bd' : '#1f1a2e';
  const lift = mood === 'shock' ? -20 : 0;
  return (
    <g>
      <path d="M-230 330 Q-220 40 -70 20 L70 20 Q220 40 230 330 Z" fill={fillFor(blank ? '#aab1cc' : '#2e8b7d', {mode: shade})} />
      <rect x={-45} y={-40} width={90} height={100} rx={30} fill={fillFor(blank ? '#bcc2da' : '#c58a62', {mode: shade})} />
      <path d="M-60 35 L0 100 L60 35" fill="none" stroke={fillFor(blank ? '#cfd4e6' : '#fff', {mode: shade})} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={-160} cy={-170} r={32} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} />
      <circle cx={160} cy={-170} r={32} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} />
      <rect x={-160} y={-350} width={320} height={360} rx={145} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} />
      <path d="M-170 -190 C-200 -420 100 -450 165 -330 Q190 -260 165 -190 Q130 -290 60 -290 Q-60 -260 -140 -285 Q-155 -240 -170 -190 Z" fill={fillFor(hair, {mode: shade, strength: 'soft'})} />
      {blank ? null : (
        <g>
          {[-65, 65].map((x, i) => (
            <g key={x}>
              <ellipse cx={x} cy={-180} rx={25} ry={blink ? 3 : 27} fill={fillFor('#fff', {mode: shade})} />
              <ellipse cx={x} cy={-178} rx={14} ry={blink ? 2 : 17} fill={fillFor('#1f1a2e', {mode: shade})} />
              <path d={`M${x - 30} ${-228 + lift} L${x + 30} ${-228 + lift - (mood === 'confused' && i === 1 ? 18 : 0)}`} stroke={fillFor(hair, {mode: shade, strength: 'soft'})} strokeWidth={13} strokeLinecap="round" />
            </g>
          ))}
          <path d="M0 -165 L-12 -118 L6 -112" fill="none" stroke={fillFor('#b87a52', {mode: shade})} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          {open > 0.08 ? (
            <g>
              <ellipse cy={-65} rx={46 - open * 8} ry={7 + open * 32} fill={fillFor('#7a2e3d', {mode: shade})} />
              <rect x={-28} y={-70 - open * 25} width={56} height={11} rx={5} fill={fillFor('#fff', {mode: shade})} />
            </g>
          ) : mood === 'shock' ? (
            <ellipse cy={-62} rx={26} ry={32} fill={fillFor('#7a2e3d', {mode: shade})} />
          ) : mood === 'confused' ? (
            <path d="M-40 -62 L-12 -72 L14 -60 L40 -68" fill="none" stroke={fillFor('#7a2e3d', {mode: shade})} strokeWidth={10} strokeLinecap="round" />
          ) : (
            <path d="M-40 -70 L0 -55 L40 -70" fill="none" stroke={fillFor('#7a2e3d', {mode: shade})} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          )}
        </g>
      )}
    </g>
  );
};
