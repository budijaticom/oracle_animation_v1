# Asset catalog

Read this before drawing anything. Reuse first; if something is missing, build it in the
right folder, add it here, add it to the gallery, and look at the result.

- `npm run gallery` renders the asset sheets and a motion demo to `out/gallery/`.
- `npm run check:assets` fails when an export is missing from this file.

## Characters (`src/characters/`)

| Name | Use it for | Options |
|---|---|---|
| `Person` | full body: student, teacher, mother, father, scammer | role, pose (stand, walk, sit, point, wave), mood, t, facing, open (mouth) |
| `StudentKid` | close-up student, or full body with complete legs and shoes | mood (incl. cry), look, blink, wave, body (bust, full), pose (stand, walk, sit, eat, turn), t, facing, hold (spoon, book, backpack) |
| `HelperRobot` | AI or guide character | mood, blink, arm |
| `Presenter` | adult talking in a video or call | open (mouth), mood, blank, blink |
| `TabbyCat` | cat examples | see file |
| `Worker` | tired or working adult | see file |
| `NeuronKid` | lab-coat learner | see file |
| `CryptoKid` | crypto explainer host | see file |
| `Starfish` | sea animal | see file |

`Person` and full-body `StudentKid` bring their own stool when sitting. `StudentKid` full-body shoes land at about y = 650 from the neck-base origin, so place the origin about 650 px above the floor, scaled. In a scene, scale it to about 1.3 or more so it is the subject.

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

Places put the floor at `FLOOR` (y = 1400). Stand characters there.

## Props (`src/props/`)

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

## Motion (`src/motion/`)

| Name | Use it for |
|---|---|
| `Camera` | keyframed pan, zoom, tilt |
| `pushIn` / `pullOut` / `follow` | ready camera keys: show a detail, reveal, track |
| `Transition` | cut between scenes: zoom, whip-left, whip-up, iris, swipe-down, glitch |
| `Shake` | an impact |
| `Flow` | dots travelling: data, money, a copied voice |
| `useT` / `pop` / `slide` / `prog` / `rnd` | timing helpers |
| `cameraAt` | camera values at a time, for custom wrappers |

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
