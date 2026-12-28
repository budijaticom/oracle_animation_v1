# Plan — "Why is AI getting smarter and faster?"

English kinetic-typography explainer. VO: en-US-AriaNeural at `--rate=+20%`,
114 words / 42.62 s (~2.67 w/s). 14 narration clauses, grouped into 12 beats
(11 spoken + 1 silent end card). Style: full-bleed poster (posterLook, hard
entrance); fresh **blueprint** reference — pale drafting-blue paper, deep
blueprint-navy ink, drafting-orange accent. Distinct from risograph red and
tabby orange.

## Palette reference
"Printed engineering / blueprint spec sheet": `paper #eaf0f6`, `ink #12283f`
(blueprint navy), `accent #ff7a1a` (drafting orange). Fits the compute/
hardware subject; nothing glowing, one orange accent for the focal element.

## Beats (spoken line → what we see → why)

| # | clause(s) | Spoken line (lock) | What we see | Why it helps |
|---|---|---|---|---|
| 1 | 0–1 | "Since 2010, … up four times a year" | Kicker **SINCE 2010**, head **TRAINING COMPUTE**, big accent **UP 4× A YEAR** | Frame-0 hook: the concrete number |
| 2 | 2 | "doubling every six months" | Head **DOUBLING EVERY**, big **6 MONTHS** | First rate: the "smarter" driver |
| 3 | 3 | "Before 2010, it took twenty" | Head **BEFORE 2010**, card **20 MONTHS** | Contrast: pre-2010 (Moore ~20 mo) |
| 4 | 4 | "Why does more compute make it smarter?" | Question head **WHY DOES MORE COMPUTE MAKE IT SMARTER?** | Sets up the mechanism |
| 5 | 5 | "Scaling laws: error drops on a straight line … add compute, data, parameters" | Head **SCALING LAWS**, custom log-log chart (error ↓ straight line), mono **COMPUTE · DATA · PARAMS** | The core mechanism, drawn concretely |
| 6 | 6 | "And it's getting faster, on top of smarter." | Head **AND IT'S GETTING FASTER**, accent **ON TOP OF SMARTER** | Turns to the "faster" half |
| 7 | 7 | "Better algorithms need half the compute … every eight months" | Card **½ THE COMPUTE**, head **SAME SCORE, EVERY 8 MONTHS** | Algorithmic progress rate |
| 8 | 8–9 | "In 2017, the transformer read a whole sentence at once, instead of one word at a time" | Head **THE 2017 TRANSFORMER**, custom vs-graphic (word-by-word → all-at-once), accent **WHOLE SENTENCE AT ONCE** | The architecture "faster" breakthrough |
| 9 | 10 | "the chips themselves double … every two and a half years" | Head **AND THE CHIPS**, card **2× SPEED**, head **EVERY 2½ YEARS** | Hardware rate |
| 10 | 11–12 | "Three curves. Stacked, multiplying." | Head **THREE CURVES.**, custom three rising curves, accent **STACKED, MULTIPLYING.** | The payoff premise: the three rates combine |
| 11 | 13 | "That's why a frontier model comes out every few months." | Head **THAT'S WHY**, **A FRONTIER MODEL**, accent **COMES OUT EVERY FEW MONTHS.** | The answer / takeaway |
| 12 | silent | — | End card: **SMARTER & FASTER** + "three curves, multiplying" stamp | Hold the payoff still |

## SFX
Auto beat-boundary set (bass-hit on open, whoosh across, ding on end card) +
a few punchy one-shots on the accent numbers (pop on 4× / 6 / 20 / ½ / 2× /
frontier).

## Verification
- Guard: every `say:`/`pulseOn:` phrases must resolve in the narration.
- Still per beat (12) → gate with owner before full render.
- ebur128: ≈ −16 LUFS, TP ≤ −1 dBFS. Contact sheet review.
