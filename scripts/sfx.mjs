import {execFileSync, spawnSync} from 'node:child_process';
import {mkdirSync, renameSync, rmSync} from 'node:fs';
import {resolve} from 'node:path';

/**
 * sfx.mjs — synthesise the reusable SFX library with ffmpeg only.
 * No downloads, no licensing. Writes public/sfx/<name>.wav
 *
 * Usage:
 *   node scripts/sfx.mjs            # all sounds
 *   node scripts/sfx.mjs pop whoosh # just these
 *
 * The sound list is story-agnostic: videos pick sounds by name.
 *
 * DESIGN RULES (so SFX never read as "noise"):
 *  - Tonal and clean: one pitch move or one bell, NOT white/pink-noise beds.
 *  - Nothing runs longer than ~0.5 s; sustained beds are the enemy on phone speakers.
 *  - One peak-normalised sound per name; volume differences come from per-cue gain.
 */

const OUT = resolve('public/sfx');
mkdirSync(OUT, {recursive: true});
const R = 48000;

const AEVAL = (expr, d) => ['-f', 'lavfi', '-i', `aevalsrc=${expr}:d=${d}:s=${R}`];

/** name -> {input: [...], af?: string} */
const SOUNDS = {
  // a soft round pop as something appears: pitch-dropping sine
  pop: {
    input: AEVAL('0.9*sin(2*PI*(420-360*t)*t+PI/2)*exp(-14*t)', 0.22),
  },
  // a quick filtered "swish" on a move to the next shot:
  // 0.35 s of pink noise with a tight bandpass + fast sine-shaped envelope
  whoosh: {
    input: ['-f', 'lavfi', '-i', `anoisesrc=c=pink:d=0.35:a=1.0:r=${R}`],
    af: 'bandpass=f=1400:width_type=q:w=900,volume=3.2*pow(sin(PI*t/0.35)\\,1.4):eval=frame',
  },
  // one deep cinematic thump, a word hitting the screen (phone-friendly 55→40 Hz)
  'bass-hit': {
    input: AEVAL('(0.95*sin(2*PI*(44+30*exp(-25*t))*t)+0.5*sin(2*PI*110*t)*exp(-10*t))*exp(-5.5*t)*min(1\\,t*500)', 0.7),
    af: 'lowpass=f=400',
  },
  // tension rising, cut off at the top: three rising sines, NO noise component
  riser: {
    input: AEVAL('(0.5*sin(2*PI*(110*t+220*t*t))+0.25*sin(2*PI*(165*t+330*t*t))+0.15*sin(2*PI*(330*t+440*t*t)))*pow(t/0.85\\,1.6)', 0.85),
    af: 'lowpass=f=2400,aecho=0.5:0.4:40:0.25',
  },
  // a bright glitter of high bells — a reveal
  shimmer: {
    input: AEVAL('0.5*(sin(2*PI*1760*t)+0.7*sin(2*PI*2637*t)+0.4*sin(2*PI*3520*t))*(0.6+0.4*sin(2*PI*9*t))*min(1\\,t*8)*exp(-4.5*t)', 0.8),
  },
  // a small bell: 1320/2640 Hz partials with a hard attack, sharp decay
  ding: {
    input: AEVAL('0.9*(sin(2*PI*1320*t)+0.55*sin(2*PI*2640*t))*exp(-14*t)*min(1\\,t*200)', 0.3),
  },
  // one clean, short "tick" — data stepping in
  tick: {
    input: AEVAL('1.4*(sin(2*PI*1900*t)+0.4*sin(2*PI*3100*t))*exp(-90*t)*min(1\\,t*300)', 0.12),
  },
  // warm wandering synth chord — loopable background bed for explainers
  pad: {
    input: AEVAL(
      '0.16*sin(2*PI*110*t)+0.12*sin(2*PI*165*t)+0.1*sin(2*PI*220*t)*(0.7+0.3*sin(2*PI*0.1*t))+0.07*sin(2*PI*277*t)*(0.6+0.4*sin(2*PI*0.05*t))+0.05*sin(2*PI*330*t)*(0.5+0.5*sin(2*PI*0.15*t))',
      20,
    ),
  },
};

const requested = process.argv.slice(2);
const names = requested.length ? requested : Object.keys(SOUNDS);
for (const name of names) {
  const def = SOUNDS[name];
  if (!def) {
    console.error(`no sound named "${name}" (have: ${Object.keys(SOUNDS).join(', ')})`);
    process.exit(1);
  }
  const out = resolve(OUT, `${name}.wav`);
  const raw = resolve(OUT, `${name}.raw.wav`);
  const args = ['-loglevel', 'error', '-y', ...def.input, ...(def.af ? ['-af', def.af] : []), '-ar', String(R), raw];
  execFileSync('ffmpeg', args);

  // Peak-normalise to -1 dBFS so every sound is reliably audible and
  // per-cue `volume` values in a video mean the same thing across sounds.
  const probe = spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'volumedetect', '-f', 'null', '-'], {
    encoding: 'utf8',
  });
  const m = /max_volume:\s*(-?[\d.]+)\s*dB/.exec(probe.stderr ?? '');
  const peak = m ? parseFloat(m[1]) : 0;
  const gain = Math.min(40, -1 - peak);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-af', `volume=${gain.toFixed(1)}dB`, '-ar', String(R), out]);
  rmSync(raw, {force: true});
  console.log(`sfx: ${name} -> public/sfx/${name}.wav (gain ${gain.toFixed(1)} dB)`);
}
