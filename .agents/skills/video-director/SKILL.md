---
name: video-director
description: Use first for any new video request. Takes a topic or prompt to a checked render: brief, facts, picture plan, stills, motion, review.
---

# Video director

This skill owns the order of work. The remotion skills cover how to build.

## 1. Brief (ask once, only what changes the result)
Write four lines: audience, the one thing they should remember, runtime, look.
If the user says "you choose", choose and say what you chose.

## 2. Facts
Follow `SCRIPT_GUIDE.md`. Put each claim and its source in `src/videos/voice/<name>.sources.md`
(never in the `.txt`, which is read aloud). Say "one theory" for what is only a theory.
No source, no claim.

## 3. Picture plan (before any code)
Write `src/videos/<name>.plan.md`, one row per beat:

| spoken line | what we SEE | what CHANGES | why it helps |

- "What we see" is a thing (a cat, a building, a clock), not the spoken words again.
- "What changes" is a verb: falls, rotates, spreads, splits, counts.
- Test: mute the video and hide the captions. Does the story still read?
- Name one visual that carries through the video and transforms from beat to beat.
- Captions already show the words. On-screen type is for a number, a name or a punchline.

Also give every row a **camera** and a **background**. Then check:
- Something acts in every scene: a call rings, money flies, a face is built. Icons with
  labels are not a scene.
- The background says where we are or how it feels.
- The main subject is at least 60% of the frame width.

Lay out new videos as `src/videos/<name>/` (see `AGENTS.md`, Project structure) and copy the
shape of `src/videos/deepfake-id-vivid/`: one file per scene, times in `timing.ts`.

Before drawing anything, read `ASSETS.md`. Reuse what is there. A new drawing goes into
`src/characters`, `props`, `backgrounds` or `motion`, then into `ASSETS.md` and the gallery
(`npm run gallery`); finish with `npm run check:assets`.

## 4. Stills first
Build each beat's key frame with no animation. Render one still per beat and look at them
together. Fix composition and size here: the subject should fill the frame, and text must
read on a phone. Show these to the user before animating when the direction is new.

### Drawing characters
Reuse first: `TabbyCat`, `Worker`, `StudentKid`, `HelperRobot` in `src/characters/`.
For a new one:
- Build it from a few large shapes, back to front: rear hair or tail, body, limbs, head, face.
- One ink colour and outline weight across the cast; flat fills; one shade tone at most.
- Big head and eyes. The silhouette must still read when the still is shrunk to phone size.
- A mood changes brows or eyes AND mouth together. One changed line is not an expression.
- Draw limbs as two strokes (thick ink, then thinner colour) so joints stay outlined.
- Expose knobs as props (mood, blink, look, arm). The video drives them from the frame.
- Render a sheet of every state (`npm run sheet` shows the pattern) and fix it before animating.

## 5. Motion
- Give the main object a move that explains something. Decorative motion comes last.
- Anticipate, act, settle. Vary easing: heavy things accelerate, light things drift.
- Lock actions to the spoken word, then hold long enough to be read (about 1 s or more).
- Keep one focal movement at a time.

### Camera and cuts
Primitives: `Camera` and `Transition` in `src/motion/`.
- A push of 1.03 to 1.06 is invisible on a phone. To show a detail, go to 1.25 to 2.
- Inside `Transition`, pass live scenes that read the clock (`useT`). A scene frozen at one
  time makes the cut look stuck.
- Move the camera to explain: push in to show a detail, pull back to show the whole, pan to follow
  something travelling. If you cannot say what the move shows, hold still.
- Plan the move in the picture plan's "what CHANGES" column, and lock its keys to spoken phrases.
- Draw the scene larger than the frame when you pan. Captions and background stay outside the camera.
- Hard cuts stay the default. Use `Transition` at a change of idea, about one in three cuts.
- Check the middle frame of every transition and frame 0 (the thumbnail), not only the key frames.

## 6. Review the render, not the code
Render the whole video, then make a contact sheet:

    ffmpeg -i out/<file>.mp4 -vf "fps=1,scale=216:-1,tile=6x7" -frames:v 1 out/sheet.png

Look at it and check:
- no frame with an empty body while the voice is talking
- no line that appears for less than 1 s
- the payoff is on screen when it is spoken, and stays
- no dead tail longer than about 2 s
- consistent alignment

Check loudness with `ffmpeg -i <file> -af ebur128=peak=true -vn -f null -`.
For an important video, ask a fresh agent to judge the contact sheet without the plan:
"What is this about, and what is weakest?" Fix, then render again.

## 7. Learn
Append to `VIDEO_LOG.md`. Add one line below for each mistake worth not repeating.

## Lessons
- KucingNyawa: the last payoff line showed for about 1 s because the end card was marked
  `silent` although the voice still spoke it. Spoken lines need a spoken beat.
- KucingNyawa: a video about a falling cat had no cat. Plan pictures before type.
- When a video feels flat, fix the script and the picture plan first; timing fixes alone change nothing a viewer notices.
