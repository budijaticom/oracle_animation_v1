# AGENTS.md — Animation v1

Guidance for AI agents (and humans) working in this repository.

## Project

Remotion 4 + TypeScript + React 18 video toolkit on a 2-core headless VPS.
Reusable SVG/React components are the core idea: author an asset once, reuse it
in every video.

## Remotion Agent Skills (installed)

This project has the official Remotion Agent Skills installed under
`.agents/skills/` (from `remotion-dev/skills`). Before doing any video work,
prefer using the matching skill over guessing. The most-used skills:

- `/remotion-best-practices` — start here; it routes to the right sub-skill.
- `/remotion-create` — new composition / video.
- `/remotion-markup` — layout, typography, animation, media, timing.
- `/remotion-render` — render a video, still, or OpenTimelineIO timeline.
- `/remotion-elements` — import a reusable Element (lower thirds, captions,
  charts, effects, etc.) into this project.
- `/remotion-docs` — look up current Remotion API / package docs.

Other installed skills (`/remotion-captions`, `/remotion-interactivity`,
`/remotion-studio`, `/remotion-multimedia`, `/remotion-maps`, `/remotion-saas`,
`/remotion-upgrade`, `/remotion-license`) live in `.agents/skills/` — list them
with `ls .agents/skills`. Keep skills up to date occasionally with
`npx remotion skills update`.

### Short-form viral skills (VYRAL content-skills)

These are MIT agent skills (from `vyralcontent/content-skills`) for writing
high-retention short-form video (TikTok, Reels, Shorts). Use them when *writing
the script and on-screen copy* of a video, not when building components:

- `viral-short-form` — hook → escalation → payoff → CTA script structure over
  any format.
- `viral-hooks` — the opening 1–3 seconds: three-layer hook (visual + verbal +
  on-screen text), archetypes, anti-patterns.
- `viral-captions-and-ctas` — captions, on-screen text, hashtags, CTAs,
  pinned comments; avoids engagement-bait.
- `viral-tiktok-content` — TikTok-specific script/hook/trend shaping.
- `viral-short-form-ideas` — idea generation (pillars, mining, repurposing).

Do not copy their content verbatim — use them to *structure* original copy.
They improve the odds; they do not guarantee virality.

## Layout

- `src/index.ts` — Remotion entry point; calls `registerRoot()`. Do not put
  compositions here.
- `src/root.tsx` — Registers all `<Composition>` entries (one per video).
- `src/components/primitives/` — Generic building blocks (`Scene`, `FadeSlide`,
  `Backdrop`, `Caption`, `Card`, `SVGFrame`, `KaraokeCaption`, `KineticKit`).
  `KineticKit.tsx` is the risograph kinetic-typography renderer: a video is a
  declarative `Beat[]` + palette, not hand-written scenes.
- `src/components/brand/` — Reusable brand assets (generated via `npm run svg`
  or hand-written typed components).
- `src/assets/` — Raw source assets (SVGs, images, fonts) that agents should
  **save to when creating new assets**.
- `src/theme.ts` — Single source of truth for colors, fonts, sizes.
- `src/lib/fonts.ts` — Loads Inter (bundled `@fontsource/inter`, weights
  400–900, works offline) once for all videos.
- `src/lib/kinetic-gen.ts` — `generateVideo()`: turns narration word-timings +
  content-only beat specs into a fully-timed `Beat[]` + SFX cues. The fast
  authoring path — blocks voice-lock to the narration with `say: "phrase"`;
  no hand-timed frames. See `src/videos/vector-db-beats.tsx`.
- `src/audio/` — `SfxCue.tsx` (one-shot effects) + `types.ts` (narration types).
- `src/videos/` — One file per video (`*-beats.tsx` = data-driven beat specs);
  `voice/<name>.txt` are the TTS scripts.
- `scripts/render-all.mjs` — Renders every registered `<Composition>` to `out/`.
- `scripts/fonts.mjs` — `npm run fonts`: prints active font config / where to edit.
- `scripts/toon/build.mts` — `npm run toon:build`: generates animeStudio assets
  (`src/toon/nova.toon.json`, `src/toon/lab.scene.json`) and validates the scene.
- `src/toon/` — animeStudio documents (character rig + scene). `src/videos/toon-lab.tsx`
  renders `lab.scene.json` via `ToonComposition` (composition id `ToonLab`).
- `.agents/skills/` — Installed Remotion + animeStudio Agent Skills (see above).
- `out/` — Rendered output. Final `.mp4` renders are tracked via Git LFS (see
  "Render delivery" under Rendering); PNGs and other intermediates are
  gitignored — never commit them.
- `VIDEO_LOG.md` — production log, one row per finished video (date, style,
  video duration, size, total wall-clock creation time). Append after every
  render so the time estimates in "Visual styles & style selection" stay
  honest.

## Asset-saving rules

Whenever you generate, draw, or export an asset, follow this checklist:

1. **Save the raw source file** under `src/assets/` with a descriptive name,
   e.g. `src/assets/logo-primary.svg`, `src/assets/icon-play.svg`.
2. **For SVGs**, keep them clean and editable:
   - Use `viewBox` so the asset scales.
   - Prefer `currentColor` or props for colors instead of hard-coded hex where
     possible.
   - Name paths/layers meaningfully in the source file.
3. **Convert SVGs to React components** with `npm run svg` (SVGR). The output
   belongs in `src/components/brand/` as typed components.
4. **Reuse before creating**: search `src/components/` and `src/assets/` for an
   existing asset before drawing a new one.
5. **Document non-obvious props** in the component's JSDoc so other agents can
   reuse them later.
6. **Keep generated code minimal and focused**; do not add one-off styling in
   video files when a reusable primitive or brand component can carry it.

## Anti-slop design rules

"AI slop" is the default look you get when no point of view is chosen: dark
navy + cyan/purple gradient, everything glowing, one fade-slide on every
element, centred stack every scene, clip-art icons, slogan copy. Before
designing a video, choose a point of view — do not inherit defaults.

### Slop tells — avoid these

- **Default dark-SaaS palette**: navy/black + cyan `#38bdf8` + purple
  `#a78bfa` + emerald + amber, radial glow blobs, faint grid. Pick colours from
  a real reference (print, film, an era, a product) — not from `theme` defaults.
- **Everything glows**: neon drop-shadows, ambient glows, glowing dot markers.
  Reserve one accent and at most one glow for the single focal element; keep
  the rest flat.
- **The same entrance on every element**: everything fading and sliding up
  30–44px in the same direction. Use 1–2 deliberate moves per scene; hard cuts
  and holds are allowed and often better.
- **Centred stack every scene**: pill → title → icon → caption, vertically
  centred on every scene. Vary the composition (off-centre, split, full-bleed,
  corner-anchored).
- **Clip-art iconography**: generic neural network, cylinder data stack,
  sparkles, rockets, gears. Draw something specific to the subject, or use a
  real object / image.
- **Slogan copy**: balanced two-line antithesis, tricolons, "No magic. Just X.",
  "X in. Y out.", "Follow for more…". Write how a person talks; concrete nouns
  and numbers over abstractions.
- **Uniform pacing**: every scene the same length and rhythm. Vary shot length;
  let the important beat hold.
- **Abstract-only explanation**: labels and arrows only. Show one concrete
  instance (a real photo, sentence, or number) and let the viewer watch it
  change.

### How to avoid it

1. **Pick a reference before a palette.** Write one line — "looks like a
   risograph print / a terminal / a chalkboard / a 90s magazine ad" — and make
   every colour, type and texture choice trace back to it. `src/theme.ts` is a
   starting point, not a mandate; per-video palettes are fine.
2. **One accent, one neutral.** Flat fills by default; effects are earned by
   the focal element.
3. **Texture beats shine.** A subtle grain overlay, slight rotation, offset hard
   shadow, or hand-drawn underline reads as human.
4. **One focal point per frame.** Squint-test the still; if three things
   compete, remove two.
5. **Hold on the payoff.** Give the key idea a beat of stillness before moving
   on.
6. **Read the copy aloud.** If it sounds like a deck or an ad slogan, rewrite
   it.

### Pre-render checklist (run on 3+ stills before a full render)

- [ ] Can I name the reference this design is based on?
- [ ] Is there exactly one accent doing the emphasis, with no gratuitous glow?
- [ ] Are at least two scenes composed differently?
- [ ] Is at least one thing concrete (real image, real number, real sentence)?
- [ ] Does the copy sound spoken, not like a slogan?
- [ ] Is there a moment that is deliberately still?

## Short-form story & pacing rules

Retention — not beauty — decides whether a short gets distributed. The story
beats below are distilled from viral short-form practice (see the `viral-*`
skills above; pacing thresholds originate from the `anima` animation-director
skill). Apply them to every explainer/story video, on top of the anti-slop
rules:

1. **Hook lands within the first 2 seconds.** One concrete claim, question, or
   wrong assumption — not a logo, not a cold open of a slow title animation.
   The first frame should already show motion and a readable hook.
2. **A visual beat every 2–4 seconds.** One idea per beat; if a shot holds
   longer than ~4s, something on screen must still be moving with intent.
3. **Escalation, not listing.** Each beat raises the stakes or the specificity
   (curiosity → tension → payoff), instead of repeating "step 1, step 2, step
   3" with equal weight.
4. **Payoff before the end.** Deliver the promised answer at ~70–85% of the
   runtime; use the last beat for the loop/CTA, not new information.
5. **Loop back where possible.** End on a frame that flows into the first
   frame; loops are rewatched, and rewatch drives distribution.
6. **Write to a speaking pace of ~2.5–2.8 words/second** if there is narration;
   captions and voice must agree on word timings.
7. **Caption everything** (many watch muted): word-synced captions in the safe
   area, one line at a time, emphasising the word being said.
8. **One CTA, earned.** Ask for the follow/save only after the payoff; avoid
   "Follow for more" clichés — say why following gives more of *this specific*
   thing.
9. **Answer the hook's promise.** Never bait-and-switch; the payoff must be
   what the hook promised, or viewers bounce and the algorithm learns.

### Story-first workflow for a new video

1. Write the script first (`viral-short-form` + `viral-hooks` skills): hook,
   3–6 beats, payoff, loop/CTA — in plain text with word timings.
2. Read it aloud against the runtime; cut until it fits the format (15s ≈
   35–40 spoken words).
3. Only then design scenes: one concrete visual per beat, composed per the
   anti-slop rules.
4. Render 3+ stills (start/middle/payoff), run the pre-render checklist and
   this pacing list, then render the full video.

## Reusing published Remotion Elements

For standard overlays, captions, charts, and effects, prefer pulling a published
Remotion Element instead of hand-building it (the `/remotion-elements` skill
covers the flow):

```bash
npx remotion elements use https://www.remotion.dev/elements/overlays/name-lower-third/ --composition <id> --yes
```

The Element's source is copied into this project and installed as a dependency;
treat it like any other local component, then customize it in place.

## Audio pipeline (TTS + SFX + captions)

Videos should be voiced and captioned, not silent. The pipeline:

1. **Write the voice script** next to the video: `src/videos/voice/<name>.txt`.
   - `[pause N]` inserts N s of silence (align lines to scene cuts).
   - `[voice <edge-voice>]…[/voice]` speaks a span with a different voice.
   - Keep it to ~2.5–2.8 spoken words/sec (see the pacing rules above).
2. **Voice it**: `npm run tts -- --name howml --file src/videos/voice/how-ml.txt --voice en-US-AndrewNeural --gap 0.5`
   → `public/narration/<name>/narration.mp3` + `narration.json` (per-word
   timings: `{w, t0, t1}`). Requires `python3`, `edge-tts`, `ffmpeg`, `ffprobe`
   and internet (edge-tts is free, no API key).
3. **Build the SFX library** (optional): `npm run sfx` → `public/sfx/*.wav`
   (pop, whoosh, bass-hit, riser, shimmer, ding, tick, pad). All ffmpeg
   -synthesised: no downloads, no licences. Add new sounds in
   `scripts/sfx.mjs` — tonal only, per the **No-noise audio rule** below.
4. **Wire it into the composition**:
   - `import narration from '../../public/narration/<name>/narration.json'`
     (typed as `Narration` from `src/audio/types.ts`),
   - `<Audio src={staticFile(narration.audio)} />` at the composition root,
   - `<KaraokeCaption words={narration.words} bottom={340} />` — word-synced
     captions (a new primitive in `src/components/primitives/`),
   - `<SfxCue at={FRAME} name="whoosh" />` for one-shot effects
     (`src/audio/SfxCue.tsx`).
5. Re-run `tts` whenever the script changes; timings in `narration.json` feed
   the captions, so they stay in sync.

Example: `HowMLWorks` uses all of it (`src/videos/voice/how-ml.txt` →
`public/narration/howml/`, SFX cues at scene cuts, karaoke captions over all
scenes).

### No-noise audio rule (mandatory)

SFX must be **clean, short, tonal events** — never noise beds. A viewer reports
"background static / unclear noise" most often because a `random()`/noise
generator ended up in the mix, not because of real music:

- **Noise beds are banned in SFX**: no `random()`, no white/pink/brown-noise
  beds, no noise-based "riser", "wind", or "tick" loops. Sustained sounds must
  be built from sine partials / filtered tonal sweeps and a fast envelope
  (`aevalsrc` with `sin(2*PI*...)`).
  *Exception*: short (≤0.5 s) band-limited, enveloped noise **transients** are
  allowed — the `whoosh` is pink noise through `bandpass=f=1400` with a sine
  envelope and reads as a swish, not a hiss. Check the spectrogram: a clean
  transient is a narrow band; a bed is broad-band haze across all frequencies.
- **Keep every SFX ≤ ~0.5 s** (a riser may stretch to ~0.9 s). Long sustained
  cues overlap scene cuts and read as a hiss bed. `SfxCue` plays 90 frames by
  default, so author the WAV short; the file's length ends the sound.
- **One peak-normalised sound per name** (−1 dBFS peak); loudness differences
  come from the per-cue `volume` prop, not from baking gain into the WAV.
- **Cue gains punctuate the VO, not compete with it**: ~0.3–0.55; the mix
  should be voice-led (target ≈ −16 LUFS integrated, true peak ≤ −1 dBFS).
  Avoid stacking many cues in one second.
- **Do not add background music unless the user asks for it.** The default mix
  is VO + karaoke captions + sparse one-shot SFX. If something reads as a
  constant bed, remove it rather than turn it down.
- **Verify the mix before delivering**: check `ebur128` loudness/peak and look
  at a spectrogram of the busy windows — a clean tonal cue is a narrow band or
  a short vertical click, a noise bed is broad-band haze across all
  frequencies. Silence after a cut should sit near −90 dB.

## Visual styles & style selection

Pick a style **before** designing any video or character. Styles come from two
layers: animeStudio character styles (built in code) and Remotion motion-graphics
styles (SVG/typography primitives).

### Character styles (animeStudio kit, built in code — fastest)

| Style | Call | Look | Est. time* | Best for |
|---|---|---|---|---|
| **Cartoon** (default) | `cartoonCharacter(look)` | TV cartoon, ~3 heads tall, big head/eyes, noodle arms, thick ink, flat colours | ~3 min | kids, comedy, family, plain-language explainers |
| **Modern** | `cartoonCharacter(look, {style:"modern"})` | natural ~5-head figure, thin even ink, dot pupils, flat colours | ~3 min | general storytelling, older/general cast |
| **Flat** | `cartoonCharacter(look, {style:"flat"})` | one near-black ink, one line weight, no shadows, tube arms, bigger heads | ~3 min | corporate, product, SaaS/UI, clean editorial |
| **Painted** | `cartoonCharacter(look, {style:"painted"})` | look's own proportions, coloured lines, cel shading, fists | ~3 min | picture-book, history, nature, editorial |
| **Anime** | `cartoonCharacter(look, {style:"anime"})` / `humanCharacter(look)` | 12 views, 6–7 heads, anime eyes/hair, Japanese mouths, chibi swap; registers: `anime:"tv"` (default), `"adventure"` (shōnen), `"film"` (hand-drawn feature) | ~3 min | anime, shōnen, slice-of-life, emotional stories |
| **Custom CartoonStyle** | `{style:{ink,shade,line,limbs,hands,eyes,posture,proportions,blush}}` | refines `painted` to match a specific art direction | ~5 min | brand/art-direction matching |
| **humanClassic** | `humanClassic(look)` | old flat anime hero, profile+front only, fewer clips | ~3 min | retro anime look only |
| **Critters & objects** | `animalCharacter`, `birdCharacter`, `blobCharacter`, `livingPropCharacter` | flat TV animals, birds, blobs, talking props | ~3 min | mascots, kids, talking-object explainers |
| **Own art, rigged** | `importSvg` / `toon import-svg`; `importLayered` / `toon import` (PSD/ORA) | your drawing turned into a rig | ~1 hour | existing illustration or hand-drawn art |
| **Hand-written rig** | `*.toon.json` | anything the kit can't draw | hours | last resort |

### Motion-graphics styles (Remotion primitives, no character rig)

| Style | Tools | Est. time* | Best for |
|---|---|---|---|
| **Kinetic typography / diagram** | `KineticKit` + `kinetic-gen` (data-only beats, voice-locked; see `vector-db-beats.tsx`) | ~7–30 min | tech, finance, process and data explainers; no recurring actor |
| **Whiteboard / hand-drawn** | Remotion SVG + grain/rough textures, or imported SVG art (`importSvg`) — **no built-in kit style** | ~30–60 min setup | teaching, sketch explainers, whiteboard lessons |
| **Stick figure** | Hand-built SVG / `.toon.json` rig — **not a kit style** | ~30–60 min setup | fast physics/demo explainers |

\* Estimates are wall-clock on this 2-core VPS: character styles cover build +
validate + turnaround sheet + a 10 s 1080×1920 render (~45 s browserless, ~60 s
Remotion). Longer video adds roughly its own duration (browserless ~4 s per
second of 9:16 video at CRF 14; Remotion ~6 s/s). Custom/import work is an
estimate — confirm on the first try.

### Style selection rule (required)

When asked to create a new video or character scene and the user has **not**
fixed a style, do not silently pick one. First show a short menu of the 3–4
most fitting options as a table — **style name, one-line look, estimated time,
and a `Recommended` label** — exactly one option labelled
`**Recommended**`, chosen from the topic, audience and goal:

- tech / finance / process / SaaS / UI → **Flat** characters or **kinetic
  typography/diagram**
- kids / comedy / family / broad public → **Cartoon**
- anime, shōnen, slice-of-life, emotional story → **Anime** (`tv` /
  `adventure` / `film` register)
- history / nature / editorial / picture-book → **Painted**
- teaching, sketch, whiteboard → **Whiteboard / hand-drawn** (custom)
- brand mascot / talking object → **Critters & objects**
- existing artwork to animate → **Own art, rigged** (`importSvg`)

If the user says "you choose" or has already named a style, proceed with the
recommended/named one and state which style you used. Example:

```
Style options for "<video title>":
| Option | Look | Est. time | |
|---|---|---|---|
| Flat | clean no-shadow 2D, tube arms | ~3 min | **Recommended** — product/UI topic, reads clearly at 9:16 |
| Cartoon | big-head TV cartoon | ~3 min | more playful, less "product" |
| Kinetic typography | text + diagrams, no actor | ~20 min | fastest if no recurring character is needed |
```

Never describe a style the kit doesn't have as built-in: there is **no**
built-in "stick" or "whiteboard" style — those are custom SVG/import work.

### Production log (required after every render)

After every finished video, append one row to `VIDEO_LOG.md` (newest last)
**before** reporting to the user:

```
| <n> | <YYYY-MM-DD HH:MM local> | <total> | out/<file>.mp4 | <topic> | <style> | <dur> | <size> | <notes> |
```

- **total** = wall clock from starting the task to the verified render on disk
  (build + voice + checks + render), e.g. `14 min` or `1 h 05 min`. Time the
  steps as you go; don't guess afterwards.
- **date/time** = local date and start time (`date '+%Y-%m-%d %H:%M'`).
- **style** = the actual style/call used (e.g. `cartoonCharacter — flat`,
  `anime (tv)`, `kinetic typography + TTS`).
- **dur** and **size** = final file duration (`ffprobe`) and `ls -lh` size.
- **notes** = voice/SFX/captions, resolution/CRF, render mode (browserless vs
  Remotion), anything that explains the time.

Use the accumulated rows to refine the AGENTS.md time estimates when they drift.

## animeStudio (character animation layer, adopted)

animeStudio (`@anime-studio/*@0.7.0`, MIT) is our 2D/2.5D cartoon character
engine: a look → full rig with ~50 clips, 26 emotions, 12 views, IK walks and
lip sync. It complements the Remotion toolkit — use it when a video needs an
acting character, not just typography and diagrams. Start with
`.agents/skills/animestudio/SKILL.md` (plus `-characters`, `-sets`,
`-animation`, `-script`); never guess clip/emotion/fx names — read them with
`npx toon describe <char>.toon.json`.

Workflow (see `scripts/toon/build.mts` for the working example):

1. **Choose the style** (see "Visual styles & style selection" above): if the
   user didn't name one, present the style options with estimated times and a
   `**Recommended**` label first.
2. **Build assets in code**: `scripts/toon/build.mts` generates
   `src/toon/nova.toon.json` (`cartoonCharacter(look)`) and
   `src/toon/lab.scene.json` (9:16 set, actors, script actions), then runs
   `validateScene(scene, {characters})`. Run with `npm run toon:build`.
3. **Validate + measure**: `npm run toon:check` (`toon validate` → schema,
   assets, full compile; `toon check` → feet sliding, reaches, looks, hints).
4. **Look at frames**: `npm run toon:sheet` writes `out/toon-sheet.png`
   (contact sheet + face close-ups). Fix acting before rendering.
5. **Render**:
   - Remotion (`ToonComposition` + `toonMetadata`, see
     `src/videos/toon-lab.tsx` and `ToonLab` in `src/root.tsx`): layer React
     overlays (e.g. `KaraokeCaption`) or share the Remotion timeline.
     `npx remotion render src/index.ts ToonLab out/toonlab.mp4 --crf=20`.
   - Browserless (`npm run toon:video` → `toon video`): faster (~42s vs 60s
     for the 10s demo on this VPS), no Chrome, CRF 14 default; no React
     overlays. Pick it for plain scene/sequence videos.

Gotchas:

- `@anime-studio/*` is ESM-only, Node ≥22: run TS via `npx tsx` with a
  **`.mts`** extension; plain `.ts` fails `ERR_PACKAGE_PATH_NOT_EXPORTED`.
- Character paths in a scene are relative to the scene file (`nova.toon.json`
  next to `lab.scene.json`). Import JSON in Remotion and pass `assets`
  explicitly (schema has no `characters` resolution there).
- `rsvg-convert` and ImageMagick are NOT installed on this VPS. Use
  `toon render`, `toon sheet`, `toon video` (they bundle resvg); skip the
  skill's ad-hoc shell examples that call rsvg-convert/magick.
- Golden rules: every actor needs a looping base clip at `t=0`
  (`{at:0, action:"play", clip:"idle", loop:true, layer:-1}`); give channels
  explicit `t=0` values; `walkTo` one at a time; coordinates are px, y down,
  degrees clockwise, seconds; actor `x,y` is between the feet; characters face
  right unless `flip: true`; never patch the engine — if it can't do it, say so.
- Scene files are validated strictly: unknown fields / pose values are
  errors; with assets loaded, invalid clip/emotion/view names list valid ones.
- `ToonComposition` plays scene `audio`/`sound` tracks itself (via
  `@remotion/media`), so you can either author dialogue in the scene
  (`say` + `lipsync` cues) or layer our `public/narration/` audio + captions
  on top.
- Current trial scene: `src/toon/lab.scene.json` — walk-in → wave → think →
  lightbulb → present → cheer, camera push/punch. `toon check` reports 0
  errors/warnings (1 hint: no-anticipation on big hand moves).

## Rendering

- Use `npm run render` for the `Intro` demo, `npm run render:all` for every
  composition, or `npm run still -- <CompositionId> out/check.png --frame=N`
  for quick single-frame checks.
- `remotion.config.ts` already sets VPS-friendly options (`concurrency=2`,
  `swangle`, jpeg frames). Do not raise concurrency beyond the CPU core count
  unless the VPS changes.
- Default output is 1920×1080 @ 30fps. Only change resolution/fps in a
  composition when there is a clear reason.
- Measured on this VPS (Dec 2026): warm still ≈ 9.5 s (cold ≈ 14 s — the
  webpack bundle cache in `node_modules/.remotion` saves ~4.5 s; batch stills
  back-to-back), 300-frame 1080×1920 render ≈ 51 s (≈2.4× realtime at CRF 20).
  Keep `render:all` sequential — parallel renders oversubscribe 2 cores. See
  README "Performance notes".

### Render delivery (getting videos off the VPS)

The VPS has no GUI; GitHub (`git pull`) is the delivery channel for finished
renders. Policy:

- **Final `.mp4` renders are tracked with Git LFS** so `git pull` brings the
  videos. Stills, contact sheets and intermediates (`out/*.png`) stay
  gitignored — they are bulk without being deliverables.
- One-time setup (if a clone lacks it):
  `sudo apt install git-lfs && git lfs install && git lfs track "*.mp4"`,
  then commit the resulting `.gitattributes`.
- GitHub LFS free quota is ~1 GB storage + ~1 GB bandwidth/month; at ~2–10 MB
  per video that is fine for one reviewer. If it ever binds, switch to
  GitHub Release assets (2 GB/file, no LFS quota) instead of growing LFS.
- Quick one-off pulls without git: `scp <host>:<repo>/out/<video>.mp4 .`
  For a browser download, run `python3 -m http.server 8000` inside `out/` and
  tunnel: `ssh -L 8000:localhost:8000 <host>`, then open
  `http://localhost:8000`.
- Note: blobs already committed before LFS stay in git history; LFS affects
  new commits only.

## Code style

- TypeScript strict mode is on; run `npx tsc --noEmit` before finishing a task.
- Use functional React components with `React.FC` and explicit prop types.
- Keep animations frame-driven and deterministic (`interpolate`, `spring`),
  avoiding time-based or side-effect-driven motion.
- Prefer existing primitives (`FadeSlide`, `Scene`, `SVGFrame`) over custom
  wrapper components.
- **Fonts**: Inter is the project font, loaded once in `src/lib/fonts.ts`
  (bundled `@fontsource/inter`, works offline) and exposed as
  `theme.fonts.sans`. Use `theme.fonts.sans` in components instead of
  hardcoding font stacks. Change weights in `src/lib/fonts.ts` only.

## What not to do

- Do not store generated video files in `src/`.
- Do not inline large SVG path data in video files when a reusable asset or
  component would be better.
- Do not install heavyweight dependencies for simple animation tasks; use
  Remotion built-ins and existing primitives first.