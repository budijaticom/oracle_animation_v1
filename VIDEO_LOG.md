# Video production log

One row per finished video, newest last. Append after every render (rule in
`AGENTS.md`). `total` = wall clock from starting the task to the verified
render on disk.

Repo reset 2026-12-28: earlier videos (rows 1–14) were removed from the tip;
their sources, renders and log rows live in git history.

| # | start (local) | total | video (out/…) | topic | style | video dur | size | notes |
|---|---|---|---|---|---|---|---|---|
| 15 | 2026-12-28 12:03 | 15 min | out/kucingnyawa.mp4 | kenapa kucing disebut punya sembilan nyawa — Bahasa Indonesia | kinetic typography — tabby poster (KineticKit + kinetic-gen, `kucing` palette + posterLook hard entrance) | 37.8 s | 2.2 MB | id-ID-GadisNeural VO at `--rate=+20%` (52 words, 35.26 s; first draft read 44.7 s — cut question opener since the hook image carries it, 76→52 words). 6 beats, every block voice-locked (`say:` + `pulseOn` on 0,03/tiga/Fisika), 3×3=9 payoff at ~72%, silent 7.5 s end card (silent beats ignore clauses — VO ends *inside* the end card, so hold covers speech + 3.3 s stillness; caught via `remotion compositions` length check 34.7→37.8 s). New warm palette: cream `#f5edda` / brown-black ink `#26180e` / tabby orange `#e2762b` ("1970s storybook poster" ref). Kit fix caught by still sweep: look `entrance:'hard'` made every block frame-0 visible, ignoring `at` — now `hardAt` cuts in fully formed *at* its time (f0 showed the f4.2s sticker). VectorDb (posterLook) re-stilled post-fix, no regression. 6 stills checked. 1135 frames CRF 20, Remotion render 1m33s. Audio: −16.8 LUFS, TP −3.4 dBFS, LRA 3.6 |
