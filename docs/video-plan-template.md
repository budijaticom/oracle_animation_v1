# Video plan template

Copy this file to `src/videos/<name>/plan.md` and fill every row before
building scenes. Motion is the default system, not a polish pass.

## Brief

- Topic:
- Audience:
- Style: notebook / vivid
- Reference look, in one line:
- Duration target:
- Voice: TTS voice and rate, or recorded file
- One concrete thing the viewer watches change:

## Motion plan

Every beat names camera, character blocking, transition, focus target, and
what changes. No static stretch over 2 to 3 seconds, except a payoff hold
named in the last column. Caption words changing does not count as motion.

| Beat and spoken line | Camera | Character blocking | Transition in | Focus target | What changes |
|---|---|---|---|---|---|
| Hook | `pushIn` on the problem | walks in, reacts | hard cut or `Wipe` | problem object, `FocusRing` | object moves, camera closes in |
| Problem | `panFollow` the moving thing | steps closer, points | match cut | moving thing | subject travels across frame |
| Close-up | push in, `rackFocus` blur up | leans in, feet planted | `MorphShape` or draw-on | key detail | detail draws on or changes state |
| Test | `zoomPunch` on the result | reacts, steps back | `Wipe` | result | result succeeds or fails visibly |
| Reveal | `pullBackReveal` | points at the whole picture | shape morph back | whole scene | parts connect into one idea |
| Recap | slow pan or drift | walks or points item by item | stagger pop-ins | each recap item | items appear in order |
| Question | `pushIn` on the choice | waves or points at A and B | `Wipe` | A and B choices | choices pop, character invites reply |

Adapt the skeleton to the topic. Do not use the same transition on every
beat, and do not zoom just because the frame feels quiet. Each move should
point at the thing the narration is naming.

## Staging rules

- Title and karaoke captions stay outside `Camera`, fixed and TikTok-safe.
  The camera moves only the scene layer.
- `ParallaxBackground` sits outside the camera and drifts slower than the
  scene. `BlurredForeground` amount rises only during close-ups.
- Character movement is blocking: enter, step, point, lean, crouch, react,
  turn, walk, exit. Idle bob alone is not movement.
- Feet and shadow stay planted during lean and crouch. Pivot around the
  shoe line.
- Shadows belong to the surface. Use `GroundShadow` outside any rotating
  or bouncing group. It tracks x only and fades as the object lifts.
- One focal point per frame. If three things compete, remove two.

## Checks before delivery

- [ ] Contact sheet shows different framing, scale, and character position
      across beats.
- [ ] `npm run check:motion -- out/<file>.mp4 --strict` passes, or the one
      static stretch is a named payoff hold.
- [ ] `npm run check:audio -- out/<file>.mp4 --strict` passes.
- [ ] Captions clear the TikTok right rail and bottom zone in stills.
- [ ] No shadow is attached to a rotating, bouncing, or falling object.
- [ ] `VIDEO_LOG.md` row appended after the verified render.
