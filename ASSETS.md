# Asset catalog

Read this before drawing anything. Reuse first; if something is missing, build it in the
right folder, add it here, add it to the gallery, and look at the result.

- `npm run gallery` renders the asset sheets and a motion demo to `out/gallery/`.
- `npm run check:assets` fails when an export is missing from this file.
- Gradient for all: every colour area is gradient shaded by default. Main
  characters, places and props accept `shade="flat"` for solid colour. See
  the Gradient section below and `out/gallery/Gradient.png`.

## Characters (`src/characters/`)

| Name | Use it for | Options |
|---|---|---|
| `Person` | full body: student, teacher, mother, father, scammer | role, pose (stand, walk, sit, point, wave), mood, t, facing, open (mouth), shade |
| `Baby` | chibi baby, age 0 to 12 months: MPASI, sleep, crawl, held, high chair | pose (lie, tummy, crawl, sit, held, highchair, reach), mood, hair (tuft, boy, girl, none), skin, hairColor, outfit, bottom, shoe, pacifier, t, facing, blink, shadow, shade |
| `Toddler` | chibi toddler, age 1 to 3: GTM, refusal, tantrum, sleep, gadget | pose (stand, waddle, sit-floor, sit-highchair, reach, push-plate, turn-head, hug), hold (cup, spoon, toy), mood, hair (boy, girl, tuft, none), skin, hairColor, outfit, bottom, shoe, t, facing, blink, shadow, shade |
| `Preschool` | chibi preschool child, age 3 to 5: emotions, sharing, experiments, school readiness | pose (stand, walk, run, sit, point, turn), hold (book, toy), mood, hair (boy, girl, tuft, none), skin, hairColor, outfit, bottom, shoe, t, facing, blink, shadow, shade |
| `StudentKid` | close-up student, or full body with complete legs and shoes | mood (incl. cry), look, blink, wave, body (bust, full), pose (stand, walk, sit, eat, turn), t, facing, hold (spoon, book, backpack), shade |
| `HelperRobot` | AI or guide character | mood, blink, arm, shade |
| `Presenter` | adult talking in a video or call | open (mouth), mood, blank, blink, shade |
| `TabbyCat` | cat examples | see file |
| `Worker` | tired or working adult | see file |
| `NeuronKid` | lab-coat learner | see file |
| `CryptoKid` | crypto explainer host | see file |
| `Starfish` | sea animal | see file |

`Person` and full-body `StudentKid` bring their own stool when sitting. `StudentKid` full-body shoes land at about y = 650 from the neck-base origin, so place the origin about 650 px above the floor, scaled. In a scene, scale it to about 1.3 or more so it is the subject.

Kids cast origin is the floor: place `Baby`, `Toddler`, and `Preschool` at y = `FLOOR`, then scale the group. Heights at scale 1 are about Baby sitting 430 px, Toddler standing 540 px, and Preschool standing 650 px. `Baby` pose `held` is the exception: its origin is below the dangling feet and it has no ground shadow by default, so place it at the parent chest height. Toddler `sit-highchair` and `push-plate`, and Baby `highchair`, include the `HighChair`; do not draw a second chair under them. The `KidsCast` gallery still shows the cast together in `DiningRoom`. The `bottom` prop drives the shorts or diaper and both pant legs; the back leg is a darker shade of the same hue, never a second hardcoded colour.

## Places (`src/backgrounds/`)

| Name | Says |
|---|---|
| `Bedroom` | at home, curious, night |
| `Classroom` | a lesson or definition |
| `DiningRoom` | meals, GTM, family table routines |
| `Office` | work, business, fraud at a company |
| `Street` | public, rumours, daily life |
| `ServerRoom` | where the AI or data lives (takes t for blinking lights) |
| `Sky` | mood colour without a place (colors, drift, scanlines). An HTML layer: keep it outside `<svg>` |

Places put the floor at `FLOOR` (y = 1400). Stand characters there. Every place and `Sky` accept `shade`.

## Props (`src/props/`)

Every prop accepts `shade`; `Title` and `Pill` text and fill are gradient by default.

| Name | Use it for |
|---|---|
| `Laptop` | using a computer (screen, children) |
| `Phone` | video, call, social feed |
| `ChatWindow` | messages appearing one by one (messages, show) |
| `DocumentSheet` | a file or claim; `stamp` marks it |
| `Database` | stored data |
| `Magnifier` | checking a source |
| `Lock` | safety, privacy (open) |
| `Shield` | protection |
| `BarChart` | something improving (values, grow) |
| `Money` | payment, scam |
| `Title` | headline that pops in |
| `Pill` | short tag |
| `Plate` | meal or refusal scene (food) |
| `Spoon` | feeding, self-feeding, refusal |
| `Cup` | drink, milk, straw cup (straw) |
| `HighChair` | toddler meal setup |
| `Emoji` | third-party food and object icons (`id`, `x`, `y`, `size`). Use one set per video, as objects in a scene. Add ids in `src/assets/vendor/emoji.json`, run `npm run emoji`, check licenses in `src/assets/vendor/SOURCES.md` |

## Motion (`src/motion/`)

| Name | Use it for |
|---|---|
| `Camera` | keyframed pan, zoom, tilt |
| `pushIn` / `pullOut` / `follow` | ready camera keys: show a detail, reveal, track |
| `panFollow` | pan with a moving subject at close-up zoom |
| `zoomPunch` | quick punch toward a payoff or impact, then settle |
| `pullBackReveal` | start on a detail, pull back to the whole scene |
| `rackFocus` | background blur, foreground amount, and focus opacity for a close-up beat |
| `Transition` | cut between scenes: zoom, whip-left, whip-up, iris, swipe-down, glitch |
| `Wipe` | diagonal colour wipe centred on a beat change |
| `MorphShape` | circle morphing into a polygon, for shape or idea changes |
| `FocusRing` | pulsing ring on the current focus target |
| `FocusSpotlight` | soft vignette spotlight inside an SVG |
| `DrawLine` | a line that draws itself on as p goes 0 to 1 |
| `Stick` | popsicle-stick draw-on line with outline and joint dot |
| `ParallaxBackground` | notebook background outside the camera, drifts slower than the scene, blur for close-ups |
| `Background` | short alias for `ParallaxBackground` |
| `BlurredForeground` | blurred edge shapes for depth during close-ups |
| `Foreground` | short alias for `BlurredForeground` |
| `GroundShadow` | surface shadow that tracks x only and fades as the object lifts; never put a shadow inside a rotating group |
| `Shake` | an impact |
| `Flow` | dots travelling: data, money, a copied voice |
| `useT` / `pop` / `slide` / `prog` / `rnd` | timing helpers |
| `cameraAt` | camera values at a time, for custom wrappers |

Motion is the default, not an extra. Every plan beat names camera,
character blocking, transition, focus target, and what changes. No static
stretch over 2 to 3 seconds except a named payoff hold. Title and captions
stay outside `Camera`. See "Motion by default" in `AGENTS.md` and the plan
template in `docs/video-plan-template.md`.

Use `glitch` at most once or twice a video, and never as a rapid flashing effect.

## Primitives (`src/components/primitives/`)

| Name | Use it for |
|---|---|
| `KaraokeCaption` | word-synced captions from narration timings; TikTok-safe layout by default, `tiktokSafe={false}` for the centred layout |
| `TikTokSafeArea` | top, right rail, and bottom caption zone overlay for still checks only; remove before production renders |
| `Scene` / `FadeSlide` / `Backdrop` / `Caption` / `Card` / `SVGFrame` / `StepPill` | generic scene, motion, background, and text building blocks |
| `KineticKit` | kinetic-typography renderer (Beat[] + palette) |

## Still inside a video folder

`src/videos/seminar-motivasi/kit.tsx` has `Peserta` (StudentKid wrapper; legs uses the full-body rig), `Desk`, `Door`,
`Flame`, `Cert`, `Pin`, `Check` and `Underline`, in that video's own palette. When a second
video needs one, move it into the folders above and add it here and to the gallery.

## Changing a rig

Add the new pose or control to `src/sheet/rigs.tsx`, run `npm run gallery` and look at
`out/gallery/Rigs.png` at both ends of every control: hands visible, props held, nothing
crossing the face or body. Then check a frame of each video that uses the character.

## Gradient (`src/styles/gradient.tsx`)

Gradient for all: no new solid fills. Derive every gradient from its base
colour with this module instead of hand-rolling ids.

| Name | Use it for |
|---|---|
| `fillFor` | SVG fill and stroke paint: `fillFor(colour)`, with `strength` soft, normal or strong, `kind` linear or radial, and `mode` from a `shade` prop |
| `GradientDefs` | all registered gradient definitions; render it last in every composition, scene or sheet |
| `cssGradient` | HTML background and panel gradient string |
| `textGradient` | HTML title, caption and label gradient text style; spread it instead of setting `color` |
| `SoftHighlight` | soft white gloss for balls, cups, screens and other glossy props |
| `useGradientScope` | local per-instance gradients with useId ids for a standalone component |
| `shadeStops` / `lighten` / `darken` | light, base and dark stops derived from one colour |
| `ShadeMode` | `'gradient'` (default) or `'flat'` solid opt-out on main characters, places and props |

Skin and hair use soft, clothes and props normal, walls, floors and panels
strong. Only exceptions: none, transparent, opacity overlays and shadows,
hairline borders and dashed check overlays, and raw currentColor source
icons in `src/assets/`. The `Gradient` gallery still shows flat beside
gradient for Person, Toddler, StudentKid, props, DiningRoom and a caption.
