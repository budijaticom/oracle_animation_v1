# animeStudio (not installed)

Moved out of `AGENTS.md`. Read this only when a character-rig video is commissioned.

## Character styles (animeStudio kit)

> **Not installed right now:** the 2026-12-28 repo reset removed the
> `@anime-studio/*` packages, the trial scene and the five `animestudio`
> agent skills that carried the how-to. Reinstall
> `@anime-studio/core`, `-kit`, `-remotion` (+ `-cli`) when a character
> video is commissioned. The table below documents what the kit offers
> once reinstalled.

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

## animeStudio (character animation layer)

animeStudio (`@anime-studio/*@0.7.0`, MIT) is a 2D/2.5D cartoon character
engine: a look → full rig with ~50 clips, 26 emotions, 12 views, IK walks and
lip sync. It complements the Remotion toolkit — use it when a video needs an
acting character, not just typography and diagrams.

**Removed in the 2026-12-28 reset:** the `@anime-studio/*` packages, the
`src/toon/` trial scene, `src/videos/toon-lab.tsx`, the `toon:*` npm
scripts and the five `animestudio` agent skills (which carried the full
workflow — rig building, sets, animation, scripts). To bring the toolchain
back: reinstall `@anime-studio/core`, `-kit`, `-remotion` (+ `-cli`), and
re-add the npm scripts you need. The removed trial scene and rig live in git
history (`git log --all -- src/toon`) as a working reference.

Gotchas that stay true whenever it is reinstalled:

- `@anime-studio/*` is ESM-only, Node ≥22: run TS via `npx tsx` with a
  **`.mts`** extension; plain `.ts` fails `ERR_PACKAGE_PATH_NOT_EXPORTED`.
- `rsvg-convert` and ImageMagick are NOT installed on this VPS. Use the
  `toon` CLI's own `render`/`sheet`/`video` commands (they bundle resvg);
  skip the skills' ad-hoc shell examples that call rsvg-convert/magick.
- Golden rules: every actor needs a looping base clip at `t=0`
  (`{at:0, action:"play", clip:"idle", loop:true, layer:-1}`); give channels
  explicit `t=0` values; `walkTo` one at a time; coordinates are px, y down,
  degrees clockwise, seconds; actor `x,y` is between the feet; characters face
  right unless `flip: true`; never patch the engine — if it can't do it, say so.
