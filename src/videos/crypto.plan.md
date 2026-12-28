# Crypto — picture plan

**Audience:** working adults / general public (no math background).
**One thing to remember:** cryptography is not secret *codes* — it's a
**scramble + a key**, and the same idea runs from a wooden rod (Sparta) to
the padlock in your browser.
**Runtime:** ~45–60 s (≈120–140 words, 2.5–2.8 w/s).
**Look:** flat cartoon — a hand-built `CryptoKid` rig (big head, thick ink,
flat fills) who *holds the key*. Mid-century "blueprint / drafting" palette
to feel like old technical drawings: ink navy `#1c2b36`, paper `#eef2f0`,
cyan-teal accent `#1f7a8c`, amber key accent `#e0912f`, cream `#fff4de`.
Reference: a mid-century engineering textbook plate, not a neon SaaS deck.

## Through-line visual

A **key** (amber, hand-drawn) that appears on every beat and transforms:
spartan rod → Caesar shift dial → Enigma rotor → RSA two-key pair →
AES block → the browser padlock. The key is the carrying object.

## Beats

| # | spoken line (clause) | what we SEE | what CHANGES | why it helps |
|---|---|---|---|---|
| 1 | hook: "Cryptography is the art of hiding a message…" | CryptoKid holds a big amber key over a scrambled word `XKQJ#9` | key rotates into place | sets the metaphor: secret = scramble + key |
| 2 | "…so only the right person can read it. The word means 'hidden writing'." | the scramble resolves into `HELLO` as the key turns | letters snap from gibberish to readable | shows plaintext↔ciphertext |
| 3 | "The Spartans hid messages on a rod called a scytale." | CryptoKid wraps a leather strip on a wooden rod; letters align on the rod, jumble when off it | rod spins, strip winds | history beat 1, transposition |
| 4 | "Caesar shifted every letter three steps — A became D." | a letter dial: A→D, B→E, C→F (three letters around) | dial rotates by 3 | history beat 2, substitution |
| 5 | "Germany's Enigma machine scrambled text with spinning rotors." | Enigma box: keyboard + 3 rotors turning as you type | rotors advance each keystroke | history beat 3, machine era |
| 6 | "It looked unbreakable — until Poland and Britain cracked it." | rotor box with a crack / key hole; Bletchley stamp | a key slot opens | the turning point: machines are breakable |
| 7 | "Then in 1977 came RSA: two keys, a public one and a private one." | two big keys: PUBLIC (cyan, anyone can hold) + PRIVATE (amber, only you) | two keys appear, one shared one secret | history beat 4 + the real "implementation" idea |
| 8 | "Anyone can lock a message with the public key; only the private key opens it." | envelope goes into a padlock (public), only the amber key unlocks | envelope → locked padlock → unlocked | shows how public-key works concretely |
| 9 | "Today AES locks your data; RSA's public key sets up the secret handshake." | a padlock with AES text inside, a handshake line to a public key | AES block + key handshake | modern implementation (symmetric + asymmetric) |
| 10 | "That's the little padlock in your browser every time you log in." | browser URL bar `https://…` with a padlock; CryptoKid taps it | URL bar + padlock appear | concrete, everyday: this is *your* crypto |
| 11 | payoff: "Hidden writing — from a wooden rod to a key in your pocket." | timeline strip: scytale → Caesar → Enigma → RSA → padlock; CryptoKid holds the amber key | timeline builds, key lands | ties history + present to the one memory |

## Anti-slop check

- One accent (amber key) doing the emphasis; cyan only for the "public" key; rest flat ink/paper.
- Varied compositions: beat 1 character-centred, 3/4 object-centred (rod/dial/machine), 10 UI, 11 timeline.
- Concrete: real letters (A→D), a real URL bar, a real padlock.
- Copy sounds spoken, not a slogan.
- One still moment: beat 8's padlock hold.
