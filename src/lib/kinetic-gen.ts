import type React from 'react';
import type {Beat, BodyBlock, KineticSfx} from '../components/primitives/KineticKit';
import type {NarrationWord} from '../audio/types';

/**
 * kinetic-gen — turn narration word-timings + short content specs into a
 * fully-timed `Beat[]` (+ SFX) for the KineticKit.
 *
 * Why: hand-timing every beat's `start`/`end` and every block's `at` (frame)
 * to the voice is the most fiddly, error-prone part of authoring a kinetic
 * explainer. The narration JSON already knows WHEN each word is spoken; the
 * author only needs to say WHAT to show, and which span of spoken words it
 * belongs to. This module computes all the seconds/frames for you.
 *
 * Usage:
 *   import {generateVideo, splitClauses} from './kinetic-gen';
 *   const {beats, sfx} = generateVideo({
 *     words: narration.words,
 *     endHold: 5.4,            // seconds appended after the last clause (end card)
 *     beats: [
 *       // blocks carry content only — `at`/`showAt`/`start`/`end` are computed
 *       { clause: [0, 0], no: '01 / 07', blocks: [
 *           {kind:'kicker', text:'SEARCH ENGINES', badge:'Q'},
 *           {kind:'head', text:'MATCH EXACT WORDS', size:84},
 *         ] },
 *       { clause: [4, 6], blocks: [{kind:'head', text:'ASK:', size:48}, ...] },
 *       // no clause → auto-assigned to the next unused clause, in order
 *       { blocks: [{kind:'head', text:'THE POINT', size:84}] },
 *     ],
 *   });
 */

export interface Clause {
  start: number;
  end: number;
}

/** Split words into clauses at pauses ≥ `gapThreshold` seconds. */
export function splitClauses(words: NarrationWord[], gapThreshold = 0.25): Clause[] {
  const out: Clause[] = [];
  if (!words.length) return out;
  let s = words[0].t0;
  let prevEnd = words[0].t1;
  for (let i = 1; i < words.length; i++) {
    const w = words[i];
    if (w.t0 - prevEnd >= gapThreshold) {
      out.push({start: s, end: prevEnd});
      s = w.t0;
    }
    prevEnd = w.t1;
  }
  out.push({start: s, end: prevEnd});
  return out;
}

/** A body block with content but no timing — the author-facing input. */
export interface ContentBlock {
  kind: 'head' | 'kicker' | 'lines' | 'rows' | 'card' | 'stamp' | 'custom';
  text?: string;
  badge?: string;
  mt?: number;
  mb?: number;
  size?: number;
  accent?: boolean;
  items?: Array<{text: string; size?: number; accent?: boolean; ls?: string; underline?: [number, number]; dimAt?: number; strike?: [number, number]}>;
  rows?: Array<{no?: string; label: string}>;
  head?: [string, string];
  big?: {value: string; unit?: string; strike?: boolean};
  foot?: string;
  footColor?: 'ink' | 'accent';
  top?: number;
  left?: number;
  rotate?: number;
  mono?: boolean;
  showAt?: number;
  render?: React.ReactNode;
}

export interface BeatSpec {
  label?: string;
  no?: string;
  /** body content (timing will be assigned). */
  blocks: ContentBlock[];
  /** clause index or [startIdx, endIdx] this beat covers. Omit for auto. */
  clause?: number | [number, number];
  /** silent (unspoken) beat — e.g. an end card. Starts after the previous
   *  beat's end and lasts `hold` seconds (default 4). */
  silent?: boolean;
  /** seconds this beat lasts (used with `silent`, or as extra hold at the end
   *  of a spoken beat). */
  hold?: number;
}

export interface GenerateSpec {
  words: NarrationWord[];
  beats: BeatSpec[];
  fps?: number;
  /** pause threshold (s) used to split clauses. */
  gapThreshold?: number;
  /** also auto-generate SFX cues at beat boundaries. Default true. */
  sfx?: boolean;
}

export interface GeneratedVideo {
  beats: Beat[];
  sfx: KineticSfx[];
  clauses: Clause[];
}

const FPS = 30;

/** Number of animate-in "slots" a block consumes (lines/rows stagger per item). */
function slotsOf(b: ContentBlock): number {
  if (b.kind === 'lines') return b.items?.length ?? 1;
  if (b.kind === 'rows') return b.rows?.length ?? 1;
  return 1;
}

/** Rebuild a body block with an `at` (local frame) assigned to each of its timed units. */
function timedBlock(b: ContentBlock, frames: number[], idx0: number): BodyBlock {
  switch (b.kind) {
    case 'head':
      return {kind: 'head', text: b.text ?? '', at: frames[idx0], size: b.size, accent: b.accent, mt: b.mt};
    case 'kicker':
      return {kind: 'kicker', text: b.text ?? '', badge: b.badge, at: frames[idx0], mb: b.mb};
    case 'lines': {
      const items = (b.items ?? []).map((it, i) => ({
        text: it.text,
        size: it.size ?? 56,
        accent: it.accent,
        ls: it.ls,
        underline: it.underline,
        dimAt: it.dimAt,
        strike: it.strike,
        at: frames[idx0 + i],
      }));
      return {kind: 'lines', items};
    }
    case 'rows': {
      const rows = (b.rows ?? []).map((r, i) => ({
        no: r.no,
        label: r.label,
        at: frames[idx0 + i],
      }));
      return {kind: 'rows', rows};
    }
    case 'card':
      return {
        kind: 'card', at: frames[idx0], accent: b.accent,
        head: b.head, big: b.big, foot: b.foot, footColor: b.footColor,
      } as BodyBlock;
    case 'stamp':
      return {
        kind: 'stamp', at: frames[idx0], text: b.text ?? '',
        top: b.top ?? 0, left: b.left, accent: b.accent, size: b.size,
        rotate: b.rotate, mono: b.mono, showAt: b.showAt,
      } as BodyBlock;
    case 'custom':
      return {kind: 'custom', render: b.render ?? null} as BodyBlock;
    default:
      return {kind: 'custom', render: null} as BodyBlock;
  }
}

export function generateVideo(spec: GenerateSpec): GeneratedVideo {
  const {words, beats, fps = FPS, gapThreshold = 0.25, sfx = true} = spec;
  const clauses = splitClauses(words, gapThreshold);

  // Resolve each beat to a [startSec, endSec] span.
  const resolved: Array<{spec: BeatSpec; start: number; end: number}> = [];
  const usedClauses = new Set<number>();
  let autoIdx = 0;
  let timelineEnd = 0; // end of the last placed beat (seconds)
  let hasSpoken = false;

  for (const bs of beats) {
    if (bs.silent) {
      const start = hasSpoken ? timelineEnd : (clauses[clauses.length - 1]?.end ?? 0);
      const hold = bs.hold ?? 4;
      resolved.push({spec: bs, start, end: start + hold});
      timelineEnd = start + hold;
      continue;
    }

    let a: number;
    let b: number;
    if (typeof bs.clause === 'number' || Array.isArray(bs.clause)) {
      const ci = bs.clause as number | [number, number];
      if (Array.isArray(ci)) {
        a = ci[0];
        b = ci[1];
      } else {
        a = ci;
        b = ci;
      }
    } else {
      // auto: next unused clause
      while (usedClauses.has(autoIdx) && autoIdx < clauses.length) autoIdx++;
      a = autoIdx;
      b = autoIdx;
      autoIdx++;
    }
    a = Math.max(0, Math.min(a, clauses.length - 1));
    b = Math.max(a, Math.min(b, clauses.length - 1));
    usedClauses.add(a);
    usedClauses.add(b);
    const start = clauses[a].start;
    const end = clauses[b].end + (bs.hold ?? 0);
    resolved.push({spec: bs, start, end});
    timelineEnd = Math.max(timelineEnd, end);
    hasSpoken = true;
  }

  const outBeats: Beat[] = [];
  for (const {spec, start, end} of resolved) {
    const span = Math.max(1, (end - start) * fps);
    // collect timing slots per block, in order
    const slots: number[] = [];
    let acc = 0;
    for (const blk of spec.blocks) {
      const n = slotsOf(blk);
      for (let i = 0; i < n; i++) slots.push(acc + i);
      acc += n;
    }
    const total = Math.max(1, slots.length);
    // distribute: unit k lands at frame round((k+1)*span/(total+1)), clamped into the beat
    const unitFrames = slots.map((k) => Math.round(((k + 1) * span) / (total + 1)));
    const body: BodyBlock[] = [];
    let offset = 0;
    for (const blk of spec.blocks) {
      const n = slotsOf(blk);
      const frames = unitFrames.slice(offset, offset + n);
      body.push(timedBlock(blk, frames, 0));
      offset += n;
    }
    outBeats.push({
      start: +start.toFixed(3),
      end: +end.toFixed(3),
      label: spec.label,
      no: spec.no,
      body,
    });
  }

  let outSfx: KineticSfx[] = [];
  if (sfx) {
    outSfx = resolved.map((r, i) => ({
      at: +r.start.toFixed(2),
      name: i === 0 ? 'bass-hit' : 'whoosh',
      volume: i === 0 ? 0.5 : 0.34,
    }));
    // final ding on the last (end-card) beat
    const last = resolved[resolved.length - 1];
    outSfx.push({at: +last.start.toFixed(2), name: 'ding', volume: 0.5});
  }

  return {beats: outBeats, sfx: outSfx, clauses};
}


