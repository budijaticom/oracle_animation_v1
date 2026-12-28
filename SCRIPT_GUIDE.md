# SCRIPT_GUIDE.md — how scripts are written here

Every video starts from a script, and every script starts from a fact. This
guide replaces formula-driven script templates: a video should feel like it
could only be about *this* subject — not one that fits any topic into the
same skeleton.

## 1. Anchor on a real, sourced fact or case

- One video = one **specific, checkable fact or real case**: a number, a
  documented event, a measurable phenomenon. Not a vibe, not a broad topic.
- Write the source in the script header (`Source: …` — paper, book, museum
  page, standards doc, reputable news). If you cannot name the source, do
  not build a video on the claim.
- A broad topic is not a concept yet. "Kucing meluruskan badan dalam
  ~0,03 detik saat jatuh" is.

## 2. Write how a person talks

- Concrete nouns and numbers over abstractions; short spoken sentences.
  Read the draft aloud and cut every line you stumble on.
- No slogan constructions: no balanced two-line antithesis, no tricolons,
  no "No magic. Just X.", no "X in. Y out."
- No formula openings ("You won't believe…", "Stop doing X", question
  templates). Open with the fact or the case itself, shown on screen at
  frame 0.

## 3. Story shape — free-form, not a template

- The opening makes one implicit promise; the video must deliver exactly
  that, before the end. No bait-and-switch.
- One idea per beat, and each beat must *add* something — a mechanism, a
  number, an origin, a consequence — never restate the previous beat.
- The tail holds the answer or one concrete takeaway. If a beat exists
  only because templates have a CTA there, cut it.

## 4. Format discipline

- Decide the runtime first. Spoken pace: English ≈ 2.5–2.8 words/sec,
  Bahasa Indonesia ≈ 1.8–2.2 words/sec at `--rate=+20%` (edge-tts).
  15 s ≈ 35–40 English words; time the draft before designing visuals.
- One language per voice track; captions are generated from the TTS word
  timings, so the script *is* the caption text — write it clean.

## 5. Calls to action

- Never generic ("Follow for more!"). If there is a CTA, it states what
  following actually gets (e.g. "sains dari fenomena sehari-hari") and
  comes only after the answer has been delivered.
- Caption styling, hashtags and pinned-comment tactics are out of scope
  for the script — the pipeline handles captions; the script contains
  spoken lines only.

## 6. From script to video

1. Save the voice script: `src/videos/voice/<name>.txt` — `[pause N]`
   inserts silence, `[voice <edge-voice>]…[/voice]` switches voice, and
   line breaks should sit on scene cuts.
2. Voice it, e.g.:
   `npm run tts -- --name <name> --file src/videos/voice/<name>.txt --voice id-ID-GadisNeural --rate=+20% --gap 0.5`
3. Design one concrete visual per beat on the generated timeline
   (`src/videos/<name>-beats.tsx`), run the pre-render checklist in
   `AGENTS.md`, then render and log the video in `VIDEO_LOG.md`.
