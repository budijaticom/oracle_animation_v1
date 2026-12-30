# AGENTS.md — Animation v1

Guidance for AI agents (and humans) working in this repository.

## Project

Remotion 4 + TypeScript + React 18 video toolkit on a 2-core headless VPS.
Reusable SVG/React components are the core idea: author an asset once, reuse it
in every video.

## Agent Skills (installed)

Installed skills live under `.agents/skills/` — three from the official
Remotion set (`remotion-dev/skills`), plus `video-director`. Before doing
any video work, prefer the matching skill over guessing:

- `/video-director` — start here for any new video: brief → facts → picture
  plan → stills → motion → review of the render.
- `/remotion-markup` — layout, typography, animation, media, timing.
- `/remotion-render` — render a video, still, or OpenTimelineIO timeline.
- `/remotion-docs` — look up current Remotion API / package docs.

The full caption/studio/maps/saas/license/viral skill sets, and the five
`animestudio` skills, were removed deliberately (2026-12-28) — do not
reinstall them, and do not run `npx remotion skills update`, which would
restore them. (The animeKit how-to they carried is documented in the
`docs/animestudio.md` if a character rig is ever commissioned.)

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
  no hand-timed frames.
- `src/audio/` — `SfxCue.tsx` (one-shot effects) + `types.ts` (narration types).
- `src/videos/<name>/` — One folder per video (see "Project structure");
  `voice/<name>.txt` are the voice scripts.
- `scripts/render-all.mjs` — Renders every registered `<Composition>` to `out/`.
- `scripts/fonts.mjs` — `npm run fonts`: prints active font config / where to edit.
- `.agents/skills/` — Installed Remotion and video-director Agent Skills (see above).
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

## Project structure

The asset list is `ASSETS.md`; read it before drawing.


```
src/characters/    people, animals, mascots (reuse before drawing a new one)
src/props/         objects a scene uses: phone, shield, money, labels
src/backgrounds/   full-frame backdrops, kept outside the camera
src/motion/        Camera, Transition, presets, focus, layers, timing helpers
src/styles/        palettes: notebook.ts, vivid.ts; gradient.tsx shading system
src/components/    older shared pieces (captions, diagrams, brand marks)
src/videos/<name>/ index.tsx (order + audio), timing.ts, plan.md, scenes/*.tsx
```

New videos use the folder layout; older single-file videos move only when edited
heavily. Reference implementation: `src/videos/seminar-motivasi/`.

## Styles

Pick one per video and name it in `plan.md`.

- **notebook**: warm paper, dark ink, one accent. Calm, diagram-led.
- **vivid**: a saturated background per place or mood, gradient-shaded
  characters, white cards, frequent camera moves. Story-led, made for TikTok.

`vivid` is an approved exception to the anti-slop list below for drifting dots
and navy/violet/cyan scene colours. Still forbidden in both: glow on
everything, the same entrance on every element, slogan copy, and icon-only
scenes.

## Gradient for all (required)

Every visual colour area uses a gradient, not a solid fill: characters, props,
places, backgrounds, shapes, panels, caption backgrounds and highlights,
titles, text and icons. The gradient is derived from the base colour in the
same hue, so notebook outlines and readability stay while flat areas gain
soft light and a dynamic, slightly 3D feel. No new solid fills.

Use the shared system in `src/styles/gradient.tsx`, never a hand-rolled
gradient id:

- SVG `fill` and `stroke`: `fillFor(colour)`; skin and hair use
  `{strength: 'soft'}` (heads and hands also `kind: 'radial'`), clothes and
  props use the default `normal`, walls, floors, panels and wipes use
  `{strength: 'strong'}`. Balls and other round glossy things use radial
  plus `SoftHighlight` where it helps.
- HTML backgrounds and panels: `cssGradient(colour)`. HTML titles, captions
  and labels: spread `textGradient(colour)` instead of setting `color`; pair
  caption halos with a drop-shadow filter, not text-shadow.
- Render `<GradientDefs />` as the last element of every composition, scene
  or sheet. Ids are deterministic per colour, strength and kind, so instances
  share definitions safely. If it is forgotten, shapes fall back to their
  solid base colour instead of disappearing, but that is a bug to fix.
- Main characters, places and props accept `shade="flat"` to restore solid
  colour for one instance. Existing colour props are unchanged: pass the
  same hex and the gradient is derived from it.
- After `npm run svg` regenerates a brand icon, reapply its `color` prop and
  gradient fills; generated `currentColor` output is not the finished asset.

Only technical exceptions: `none`, `transparent`, opacity overlays and
shadows, hairline borders and dashed check overlays where a gradient would
be unreadable, and raw `currentColor` source icons in `src/assets/` (their
React versions in `src/components/brand/` do use gradients). Check the
before and after in `out/gallery/Gradient.png` after `npm run gallery`.


## Cast by age (required for parenting topics)

Pick the character by the child age in the topic, not by habit:

- `Baby` for age 0 to 12 months: MPASI, sleep, crying, tummy time, crawling,
  first foods, being held, high chair.
- `Toddler` for age 1 to 3: GTM and food refusal, tantrum, rewel, sleep
  routine, gadget limits, toilet training. Use `push-plate`, `turn-head`,
  `sit-highchair`, `waddle`, and `hug` for refusal and repair beats.
- `Preschool` for age 3 to 5: emotions, sharing, screen rules, simple
  experiments, school readiness.
- `StudentKid` for school-age children, about 6 to 9. Do not use StudentKid
  as a toddler substitute in a meal or tantrum scene.
- `Person` role `mother` or `father` for the parent. A held baby sits at the
  parent chest; the baby origin is below the dangling feet and has no ground
  shadow while held.

The kids cast is chibi in proportion but notebook in style: big head, round
cheeks, short limbs, complete hands and feet, same ink and gradient colours as
`StudentKid` and `Person`. Do not switch to a separate anime style for cute
topics. Kids cast origin is the floor, except held baby. High-chair poses
include the chair. Check new poses in `out/gallery/Rigs.png` and the combined
scene in `out/gallery/KidsCast.png` after `npm run gallery`.

## Pants and paired colours (required)

Both legs of a pair come from one colour. The `bottom` prop on `Baby`,
`Toddler` and `Preschool` drives the shorts, diaper and both pant legs;
`Person` legs come from the role look and `StudentKid` legs from
`STUDENT.pants`. The back leg or back sleeve may be darker for depth, but
only as `darken(colour, 'soft')` from `src/styles/gradient.tsx`, the same
hue derived from the same base colour. Never hardcode a second hex for the
back leg, back arm or spine shade: when a scene changes `bottom`, a
hardcoded back leg keeps the old colour and the character ends up in
mismatched pants (blue shorts, one red leg, one blue leg). The same rule
covers skin legs below shorts, socks and shoes: one colour per pair, both
sides. Leg ends must stay inside the shoe, with the sole on the floor
origin when standing, so no round limb cap peeks out below the shoe.

Check it in the gallery: the `Rigs` rows and the `KidsCast` sample use
non-default `bottom` colours (pink Toddler, blue Preschool) on purpose, so
a mismatched leg is visible at once. `npm run check:paired` greps the
characters for the hardcoded back-limb pattern and fails if it returns.

## Motion by default (required)

A video is not a static diagram with captions. Motion is the default system,
not decoration added after a complaint. Use the helpers in `src/motion/`
(`Camera`, `Transition`, `pushIn`, `panFollow`, `zoomPunch`,
`pullBackReveal`, `rackFocus`, `FocusRing`, `MorphShape`, `Wipe`,
`DrawLine`, `ParallaxBackground`, `BlurredForeground`, `GroundShadow`)
before hand-building a one-off effect in a video folder. When a video folder
grows a good helper, promote it into `src/motion/`, add it to `ASSETS.md`,
and show it in the motion demo.

### Motion plan

Every `plan.md` beat row must name:

| Beat | Camera | Character blocking | Transition in | Focus target | What changes |
|---|---|---|---|---|---|

Rules:

- No static tableau longer than 2 to 3 seconds. A longer hold is allowed
  only as a deliberate payoff beat, and the plan must say so.
- Something visible changes every 2 to 3 seconds: camera position or zoom,
  character position or pose, a transition, a focus change, or a concrete
  object changing state. Caption words changing is not enough.
- Character movement is blocking, not idle bob. The character enters,
  steps closer, points, leans, crouches, reacts, turns, walks, or exits.
  Idle bob alone does not count as movement.
- Feet and shadow stay planted during lean and crouch. Pivot around the
  shoe line so the character does not float or slide.
- Title and karaoke captions stay outside `Camera`, fixed and TikTok-safe.
  The camera moves only the scene layer. Backgrounds use
  `ParallaxBackground` outside the camera and drift slower than the scene.
- Focus is a storytelling tool: push in and blur the background when a
  detail is named, use `FocusRing` or `FocusSpotlight` on the target, then
  pull back for the reveal. Do not blur everything all the time.
- Transitions carry meaning: `MorphShape` for shape or idea changes,
  `Wipe` for a beat change, `Transition` kinds for scene cuts. Vary them;
  the same transition on every beat reads as a template.

### Default beat template

Start from this skeleton, then adapt it to the topic:

1. Hook: `pushIn` on the problem object or character reaction.
2. Problem: `panFollow` the moving thing, character steps in.
3. Close-up: `rackFocus` plus `FocusRing` on the key detail.
4. Change: `MorphShape` or `Wipe` into the explanation.
5. Test: `zoomPunch` on the result, character reacts.
6. Reveal: `pullBackReveal` to the whole picture.
7. Recap: slow drift or pan, character walks or points at each item.
8. Question: `pushIn` on the choice, character waves or points.

### Shadow rule

A shadow belongs to the surface, never to the object. Never put a shadow
inside a rotating, bouncing, or falling group, or it will orbit with the
object. Use `GroundShadow`: it stays on the surface line, tracks x only,
and gets smaller and lighter as the object lifts. The same rule applies to
character shadows during jumps, leans, and falls.

### Motion check

Before delivering a render, run:

```
npm run contact-sheet -- <CompositionId>
npm run check:motion -- out/<file>.mp4 --strict
```

`check:motion` samples one frame per second and fails on a static stretch
over 3 seconds in strict mode. It is a smoke alarm, not proof of good
motion: still look at the contact sheet for framing, scale, and character
position changes across beats.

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
2. **One accent, one neutral.** Same-hue gradient fills by default (see
   "Gradient for all"); glow and shine effects are earned by the focal element.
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
- [ ] Does every beat name camera, blocking, transition, and focus target?
- [ ] Is there no static stretch over 3 seconds, except a named payoff hold?
- [ ] Do shadows stay on their surface while objects move?

## Script & story

Before any new video, follow `SCRIPT_GUIDE.md`.

## Audio pipeline (TTS + SFX + captions)

Videos should be voiced and captioned, not silent. The pipeline:

1. **Write the voice script** next to the video: `src/videos/voice/<name>.txt`.
   - `[pause N]` inserts N s of silence (align lines to scene cuts).
   - `[voice <edge-voice>]…[/voice]` speaks a span with a different voice.
   - Keep it to ~2.5–2.8 spoken words/sec (see `SCRIPT_GUIDE.md`).
2. **Voice it**: `npm run tts -- --name <name> --file src/videos/voice/<name>.txt --voice id-ID-GadisNeural --rate=+20% --gap 0.5`
   → `public/narration/<name>/narration.mp3` + `narration.json` (per-word
   timings: `{w, t0, t1}`). Requires `python3`, `edge-tts`, `ffmpeg`, `ffprobe`
   and internet (edge-tts is free, no API key).
3. **Build the SFX library** (optional): `npm run sfx` → `public/sfx/*.wav`
   (pop, whoosh, bass-hit, riser, shimmer, ding, tick). All ffmpeg
   -synthesised: no downloads, no licences. Add new sounds in
   `scripts/sfx.mjs` — tonal only, per the **No-noise audio rule** below.
4. **Wire it into the composition**:
   - `import narration from '../../public/narration/<name>/narration.json'`
     (typed as `Narration` from `src/audio/types.ts`),
   - `<Audio src={staticFile(narration.audio)} />` at the composition root,
   - `<KaraokeCaption words={narration.words} bottom={380} />`: word-synced
     captions (a new primitive in `src/components/primitives/`),
   - `<SfxCue at={FRAME} name="whoosh" />` for one-shot effects
     (`src/audio/SfxCue.tsx`).
5. Re-run `tts` whenever the script changes; timings in `narration.json` feed
   the captions, so they stay in sync.

Example: `src/videos/seminar-motivasi/` (`voice/seminar-motivasi.txt` →
`public/narration/seminar-motivasi/` → `timing.ts` → scenes).

### Recorded voice instead of TTS

When the user supplies the voice (WAV/MP3), do not run `tts`. Run
`npm run transcribe -- --name <name> --file <audio> --lang id`, read the
printed text, and rerun with `--replace heard=correct` for misheard words.
The output has the same shape as TTS narration, so captions and voice locks
work unchanged. The voice sets the runtime; plan beats around its pauses.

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

### Character styles

Hand-built SVG rigs in `src/characters/` are what is available now. The
animeStudio styles need a reinstall first: see `docs/animestudio.md`.

### Motion-graphics styles (Remotion primitives, no character rig)

| Style | Tools | Est. time* | Best for |
|---|---|---|---|
| **Kinetic typography / diagram** | `KineticKit` + `kinetic-gen` (data-only beats, voice-locked; see the usage example in `src/lib/kinetic-gen.ts`) | ~7–30 min | tech, finance, process and data explainers; no recurring actor |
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

## Rendering

- Use `npm run render` (same as `render:all`) for every composition in
  `src/root.tsx`, or
  `npm run still -- <CompositionId> out/check.png --frame=N`
  for quick single-frame checks.
- `remotion.config.ts` already sets VPS-friendly options (`concurrency=2`,
  `swangle`, jpeg frames). Do not raise concurrency beyond the CPU core count
  unless the VPS changes.
- Default output is 1080×1920 @ 30fps (`src/theme.ts`). Only change resolution/fps in a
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