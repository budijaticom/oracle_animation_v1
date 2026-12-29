import type React from 'react';
import type {Beat, BodyBlock, KineticLayout, KineticSfx, Verb} from '../components/primitives/KineticKit';
import type {NarrationWord} from '../audio/types';
import {FPS} from '../theme';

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
 * Entrances (per block, in order of priority):
 *   - `at`: author-pinned local frame (escape hatch).
 *   - `say: "exact words"`: the block pops in exactly when that phrase starts
 *     being spoken (matched against the narration words). This is the default
 *     way to lock visuals to the voice.
 *   - neither: auto — the block joins an even distribution across the beat.
 *     Auto blocks are placed after the last pinned entrance, so explicit
 *     timings never get visually reordered by autos.
 *   - `after`: extra delay (seconds) on top of `at`/`say`.
 *
 * Motion verbs keep a beat from going static after its entrances:
 *   - `pulseOn`: scale punch when the phrase is spoken (accent word hits).
 *   - `shakeOn`: quick decaying shake when the phrase is spoken.
 *   - `drift`:   slow continuous [dx, dy] px/s float for long holds.
 *
 * Usage:
 *   import {generateVideo, splitClauses} from './kinetic-gen';
 *   const {beats, sfx} = generateVideo({
 *     words: narration.words,
 *     endHold: 5.4,            // seconds appended after the last clause (end card)
 *     beats: [
 *       // blocks carry content only — `at`/`showAt`/`start`/`end` are computed
 *       { clause: [0, 0], no: '01 / 07', blocks: [
 *           {kind:'kicker', text:'SEARCH ENGINES', badge:'Q', say:'Most programs'},
 *           {kind:'head', text:'MATCH EXACT WORDS', size:84, say:'exact words'},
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

/** Normalise a narration word / phrase token for matching. */
const normWord = (w: string) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']+/g, '');

/**
 * First word index at or after `from` where `phrase` starts being spoken
 * (exact token match), or null. Pass `from` when a word repeats in the script.
 */
export function findPhrase(words: NarrationWord[], phrase: string, from = 0): number | null {
  const toks = phrase.split(/\s+/).map(normWord).filter(Boolean);
  if (!toks.length) return null;
  const hay = words.map((w) => normWord(w.w));
  outer: for (let i = from; i + toks.length <= hay.length; i++) {
    for (let j = 0; j < toks.length; j++) {
      if (hay[i + j] !== toks[j]) continue outer;
    }
    return i;
  }
  return null;
}

/** Frames between staggered units of a pinned `lines`/`rows` block. */
const STAGGER = 4;

/** A body block with content but no timing — the author-facing input.
 *  Timing fields (`at`/`say`/`after`) and verbs (`pulseOn`/`shakeOn`/`drift`)
 *  are resolved by `generateVideo` into local frames on the output block. */
export interface ContentBlock extends Omit<Verb, 'pulseAt' | 'shakeAt' | 'wobbleAt'> {
  kind: 'head' | 'kicker' | 'type' | 'lines' | 'rows' | 'card' | 'stamp' | 'custom';
  text?: string;
  badge?: string;
  mt?: number;
  mb?: number;
  size?: number;
  accent?: boolean;
  /** slight decorative rotation for `head` (deg). */
  rotate?: number;
  /** hollow outline text for `head`. */
  hollow?: boolean;
  /** accent sticker background for `head`. */
  bg?: boolean;
  /** typewriter speed for `type` (chars/sec, default 15). */
  cps?: number;
  items?: Array<{text: string; size?: number; accent?: boolean; ls?: string; underline?: [number, number]; dimAt?: number; strike?: [number, number]}>;
  rows?: Array<{no?: string; label: string}>;
  head?: [string, string];
  big?: {value: string; unit?: string; strike?: boolean};
  foot?: string;
  footColor?: 'ink' | 'accent';
  top?: number;
  left?: number;
  mono?: boolean;
  showAt?: number;
  render?: React.ReactNode;
  /** author-pinned entrance, local frame inside the beat (escape hatch). */
  at?: number;
  /** voice lock: pop in exactly when this phrase starts being spoken. */
  say?: string;
  /** extra delay (seconds) added to the `at`/`say` entrance. */
  after?: number;
  /** scale punch when this phrase starts being spoken. */
  pulseOn?: string;
  /** quick decaying shake when this phrase starts being spoken. */
  shakeOn?: string;
  /** decaying rotate wobble when this phrase starts being spoken. */
  wobbleOn?: string;
  /** no entrance animation — fully visible from the beat's first frame
   *  (use for the hook so frame 0 / the thumbnail is readable). */
  instant?: boolean;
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
  /** composition preset for this beat (default `column`). */
  layout?: KineticLayout;
  /** set false to hide the chrome rule (label + page number) on this beat. */
  chrome?: boolean;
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

/** Number of animate-in "slots" a block consumes (lines/rows stagger per item). */
function slotsOf(b: ContentBlock): number {
  if (b.kind === 'lines') return b.items?.length ?? 1;
  if (b.kind === 'rows') return b.rows?.length ?? 1;
  return 1;
}

/** Rebuild a body block with an `at` (local frame) assigned to each of its timed units. */
function timedBlock(b: ContentBlock, frames: number[], verb: Verb): BodyBlock {
  switch (b.kind) {
    case 'head':
      return {kind: 'head', text: b.text ?? '', at: frames[0], size: b.size, accent: b.accent, mt: b.mt, rotate: b.rotate, hollow: b.hollow, bg: b.bg, instant: b.instant, ...verb};
    case 'kicker':
      return {kind: 'kicker', text: b.text ?? '', badge: b.badge, at: frames[0], mb: b.mb, instant: b.instant, ...verb};
    case 'type':
      return {kind: 'type', text: b.text ?? '', at: frames[0], size: b.size, accent: b.accent, cps: b.cps, ...verb} as BodyBlock;
    case 'lines': {
      const items = (b.items ?? []).map((it, i) => ({
        text: it.text,
        size: it.size ?? 56,
        accent: it.accent,
        ls: it.ls,
        underline: it.underline,
        dimAt: it.dimAt,
        strike: it.strike,
        at: frames[i],
      }));
      return {kind: 'lines', items, ...verb};
    }
    case 'rows': {
      const rows = (b.rows ?? []).map((r, i) => ({
        no: r.no,
        label: r.label,
        at: frames[i],
      }));
      return {kind: 'rows', rows, ...verb};
    }
    case 'card':
      return {
        kind: 'card', at: frames[0], accent: b.accent,
        head: b.head, big: b.big, foot: b.foot, footColor: b.footColor, ...verb,
      } as BodyBlock;
    case 'stamp':
      return {
        kind: 'stamp', at: frames[0], text: b.text ?? '',
        top: b.top ?? 0, left: b.left, accent: b.accent, size: b.size,
        rotate: b.rotate, mono: b.mono, showAt: b.showAt, ...verb,
      } as BodyBlock;
    case 'custom':
      // opt-in entrance: a pinned (`at`/`say`) custom is hidden until its time;
      // unpinned customs stay visible from the beat start (old behaviour).
      return {
        kind: 'custom', render: b.render ?? null,
        ...(b.at !== undefined || b.say ? {at: frames[0]} : {}),
        ...verb,
      } as BodyBlock;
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

  // No empty screen during narration pauses: each beat lasts until the next one.
  if (resolved.length) resolved[0].start = 0;
  for (let i = 0; i < resolved.length - 1; i++) resolved[i].end = resolved[i + 1].start;

  const outBeats: Beat[] = [];
  for (const {spec, start, end} of resolved) {
    const span = Math.max(1, (end - start) * fps);
    const local = (t: number) => Math.max(0, Math.round((t - start) * fps));
    const clampF = (f: number) => Math.max(0, Math.min(span - 1, Math.round(f)));

    // A voice lock that matches nothing must fail loudly, not fall back to auto timing.
    const locate = (phrase: string) => {
      const i = findPhrase(words, phrase);
      if (i === null) throw new Error(`kinetic-gen: phrase not in narration: ${phrase}`);
      return i;
    };

    // Voice phrases → beat-local frames (for `say` locks and verbs).
    const verbsOf = (b: ContentBlock): Verb => {
      const v: Verb = {};
      if (b.drift) v.drift = b.drift;
      if (b.pulseOn) {
        v.pulseAt = local(words[locate(b.pulseOn)].t0);
      }
      if (b.shakeOn) {
        v.shakeAt = local(words[locate(b.shakeOn)].t0);
      }
      if (b.wobbleOn) {
        v.wobbleAt = local(words[locate(b.wobbleOn)].t0);
      }
      return v;
    };

    // 1. explicit entrances: author pin (`at`) or voice lock (`say`).
    const pins = spec.blocks.map((b) => {
      let f: number | null = null;
      if (b.at !== undefined) {
        f = b.at + (b.after ?? 0) * fps;
      } else if (b.say) {
        f = local(words[locate(b.say)].t0) + (b.after ?? 0) * fps;
      }
      return f === null ? null : clampF(f);
    });
    // Autos are distributed after the LAST pinned entrance, so explicit
    // timings are never visually reordered by auto blocks.
    const floor = pins.reduce<number>((m, f) => (f !== null ? Math.max(m, f) : m), 0);

    // 2. auto blocks: their slots spread evenly across [floor, span].
    //    (No pins → floor 0 → identical to the old even distribution.)
    const totalAuto = Math.max(1, spec.blocks.reduce((n, b, i) => (pins[i] === null ? n + slotsOf(b) : n), 0));
    let autoK = 0;
    const body: BodyBlock[] = spec.blocks.map((blk, i) => {
      const n = slotsOf(blk);
      const pin = pins[i];
      const frames: number[] = [];
      if (pin !== null) {
        // pinned: first unit lands on the pin, siblings stagger (lines/rows).
        for (let k = 0; k < n; k++) frames.push(clampF(pin + k * STAGGER));
      } else {
        for (let k = 0; k < n; k++) {
          frames.push(clampF(floor + ((autoK + 1) * (span - floor)) / (totalAuto + 1)));
          autoK++;
        }
      }
      return timedBlock(blk, frames, verbsOf(blk));
    });

    outBeats.push({
      start: +start.toFixed(3),
      end: +end.toFixed(3),
      label: spec.label,
      no: spec.no,
      body,
      layout: spec.layout,
      chrome: spec.chrome,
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


