---
name: clean-out
description: Clean out/ to reduce disk usage and retire orphan or matching video sources. Inventories renders, stills, gallery and source sets, asks how many final .mp4 results to keep (default last 3, or clear all), previews out/ plus related source/voice/narration deletions, requires separate confirmation for tracked source deletion, deletes, updates root/render wiring and live docs, verifies, and reports freed space.
---

# Clean out/

Goal: reduce storage used by `out/` and remove source sets that no longer have a
current render. Final `.mp4` renders are tracked via Git LFS; stills
(`out/*.png`) are gitignored scratch; `out/gallery/` is regenerable with
`npm run gallery`.

## 1. Inventory (always first)

Run and show a short summary, including empty-`out/` edge cases:

```bash
du -sh out .git/lfs 2>/dev/null
find out -maxdepth 1 -type f -name '*.mp4' -printf '%TY-%Tm-%Td %TH:%TM %s %p\n' 2>/dev/null | sort -r
find out -maxdepth 1 -type f -name '*.png' -printf '%s\n' 2>/dev/null | awk '{s+=$1; n++} END {printf "%d PNG stills, %.1f MB\n", n, s/1048576}'
du -sh out/gallery 2>/dev/null
```

Treat `.mp4` as the "results"; `.png` stills and `out/gallery/` are separate.

### Orphan source check

Run these checks and fill the table below instead of guessing from listings:

```bash
grep -n "import .* from './videos/" src/root.tsx
sed -n '/const FILE = {/,/};/p' scripts/render-all.mjs
node - <<'NODE'
const fs = require('fs');
const map = Object.fromEntries(
  [...fs.readFileSync('scripts/render-all.mjs', 'utf8')
    .matchAll(/^\s*([A-Za-z0-9_]+):\s*'([^']+)'/gm)].map((m) => [m[1], m[2]]),
);
const root = fs.readFileSync('src/root.tsx', 'utf8');
const ids = [...root.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
for (const id of ids) {
  const file = map[id];
  const out = file ? `out/${file}.mp4` : 'NO FILE-MAP ENTRY';
  const status = file && fs.existsSync(out) ? 'present' : 'orphan-candidate';
  console.log(`${id}\t${out}\t${status}`);
}
NODE
```

Also check for video entries not imported by `src/root.tsx` and list narration/
voice files not used by kept entries:

```bash
node - <<'NODE'
const fs = require('fs');
const root = fs.readFileSync('src/root.tsx', 'utf8');
const entries = [...root.matchAll(/from '\.\/videos\/([^']+)'/g)]
  .map((m) => m[1].replace(/\/index$/, ''));
for (const name of fs.readdirSync('src/videos')) {
  if (name === 'voice') continue;
  const base = name.replace(/\.tsx$/, '').replace(/\.plan\.md$/, '').replace(/-beats$/, '');
  if (!entries.some((e) => e === base || base.startsWith(`${e}-beats`) || base === `${e}.plan`)) {
    console.log(`unreferenced-candidate\t${name}`);
  }
}
NODE
grep -RohE "public/narration/[^/'\"]+" src/videos src/root.tsx | sort -u
find public/narration -mindepth 1 -maxdepth 1 -type d | sort
ls src/videos/voice 2>/dev/null
```

Orphan table to show:

| source set | composition/import | mapped `out` render | referenced by kept composition? | disposition |
|---|

Rules:
- **Orphan candidate** = active composition with no matching `out/*.mp4`, or
  unreferenced video/voice/narration not used by any kept composition.
- If the candidate is recent or could be work-in-progress, label it `WIP —
  keep`; never treat "no render yet" alone as proof it is unused.
- A source with no render is only retired when the user explicitly selects it
  as an orphan (default: no) or it belongs to an `.mp4` deleted in this run.

## 2. Ask the user

Ask the choices once; confirmations for destructive previews happen separately
in section 4.

- "Keep the last how many `.mp4` renders? (default: 3; 0 = clear all)"
- "Delete all scratch PNG stills too? (default: yes; gallery kept unless clear all)"
- "Retire sources tied to retired `.mp4` renders, their voice scripts and narration? (default: yes; shown in preview)"
- "Retire orphan source sets (list shown above)? (default: no; select only the ones to remove)"

Rules:
- `N = 3` means keep the 3 newest `.mp4` by mtime, delete older ones.
- `0`, `none` or `clear all` means delete every `.mp4`, all root `out/*.png`,
  and `out/gallery/`.
- "all" results means keep every `.mp4`; still delete stills/sources only if agreed.
- If no reply gives a number, use the default 3 and say so.
- Source retirement covers matching `out` deletions plus only the orphan sets
  the user explicitly approved.
- If `clear all` plus source retirement removes every composition, warn that no
  renders/compositions will remain and require explicit confirmation.

## 3. Resolve related source sets

For each retired `.mp4` (matched via `scripts/render-all.mjs` `FILE` map) and
each orphan source set explicitly approved by the user:

1. **Composition id:** read `scripts/render-all.mjs` `FILE` map; match value
   `<file>` to the id. If absent, find the `<Composition id>` and its import in
   `src/root.tsx`.
2. **Video entry/folder:** follow that composition's import in `src/root.tsx`:
   - single file `src/videos/<entry>.tsx` → delete entry file;
   - folder `src/videos/<entry>/` (`index.tsx` + scenes/timing/plan) → delete
     the whole folder;
   - delete its sibling plan/helper files (`<entry>.plan.md`,
     `*-beats.tsx`) only if `grep` shows no kept composition imports them.
3. **Narration + voice:** find the entry's
   `public/narration/<slug>/narration.json` import. Delete
   `public/narration/<slug>/` and `src/videos/voice/<slug>.txt` +
   `<slug>.sources.md` **only if no kept video still imports that slug**.
   If the slug filename does not match the voice basename, derive the voice
   file by searching `src/videos/voice/` and verifying the file is unused by
   every kept composition; never delete an ambiguous file without listing it.
   If a video shares another video's narration, keep that narration while any
   kept video imports it.
4. **Wiring:** edit to remove all references to the retired composition:
   - `src/root.tsx`: import + `<Composition>`;
   - `scripts/render-all.mjs`: `FILE` entry;
   - `package.json` `render` script: if it names the retired composition,
     repoint it deterministically to the newest kept composition's output
     file. If zero compositions remain (explicit clear-all), remove the
     `render` script and report it.
5. **Live docs:** grep live docs/scripts for exact deleted entry/voice/slug
   paths and update only references that point at files being deleted (e.g.
   `README.md`, `AGENTS.md`, script usage comments). Do not rewrite unrelated
   docs. Treat `VIDEO_LOG.md` as history: never edit it; report historical
   mentions only.
6. Keep shared/reusable assets: `src/characters`, `src/props`,
   `src/backgrounds`, `src/motion`, `src/components`, `src/sheet`, `ASSETS.md`
   and `public/sfx`; sheets/gallery still use them. Do not delete shared
   components only because one retired video used them.

Verify paths by grep before deleting; never guess by filename alone.

## 4. Preview and two-step confirmation

List exact `out/` files, exact related source paths, and total bytes to free.
This is destructive and irreversible — use plain, clear language (no terse
fragments).

After the preview, require separate explicit confirmations:

1. "Confirm deleting these `out/` files?"
2. If any tracked source/voice/narration or config file will be deleted:
   "Confirm permanently deleting these tracked source files and updating
   `src/root.tsx` / `scripts/render-all.mjs` / `package.json`?"

If the user confirms only `out/` deletion, do not delete or edit sources. Never
delete before the relevant confirmation.

Build the out lists (newest first):

```bash
find out -maxdepth 1 -type f -name '*.mp4' -printf '%T@ %s %p\n' | sort -nr
find out -maxdepth 1 -type f -name '*.png' -printf '%s %p\n' | sort -nr
```

Delete list for `N`:

```bash
find out -maxdepth 1 -type f -name '*.mp4' -printf '%T@ %p\n' \
  | sort -nr | tail -n +$((N + 1)) | cut -d' ' -f2-
```

For `clear all` include all `out/*.mp4`, all root `out/*.png`, and
`out/gallery/`.

## 5. Delete (only after confirmation)

Root PNG stills:

```bash
find out -maxdepth 1 -type f -name '*.png' -delete
```

Older `.mp4` (keep newest `N`, disk only):

```bash
find out -maxdepth 1 -type f -name '*.mp4' -printf '%T@ %p\n' \
  | sort -nr | tail -n +$((N + 1)) | cut -d' ' -f2- \
  | while IFS= read -r f; do rm -- "$f"; done
```

Clear all additionally:

```bash
rm -f -- out/*.mp4
rm -rf -- out/gallery
```

Related source deletions (only after source confirmation, only approved paths):

```bash
rm -f -- <approved video entry/plan/helper files>
rm -f -- <approved voice .txt/.sources.md>
rm -rf -- <approved video folder and public/narration/<slug> dirs>
```

Then edit `src/root.tsx`, `scripts/render-all.mjs`, `package.json`, and live
docs to drop the retired composition references.

Bounds:
- Delete only `out/` files for stills/gallery/mp4 cleanup, plus approved
  related source paths proven tied to retired renders.
- Never delete narration/voice/entry files still referenced by a kept video.
- Never touch `VIDEO_LOG.md` history, `.git/`, or shared assets listed above.
- Never run `git rm`, `git add`, `git reset`, `git checkout`, or `git commit`.
- Never delete `out/` itself or unrelated files.

## 6. Verify and report

If source files changed, verify:

```bash
npm run typecheck
npm run check:assets
npx remotion compositions src/index.ts --quiet
```

Check that each kept composition's narration files still exist:

```bash
grep -rhoE "public/narration/[^/'\"]+/narration\.json" src/videos | sort -u \
  | while IFS= read -r p; do
      test -f "$p" || echo "MISSING $p"
      test -f "${p%.json}.mp3" || echo "MISSING ${p%.json}.mp3"
    done
```

The composition list must match the kept renders. If zero compositions were
explicitly requested via clear-all, treat an empty list as expected only after
confirming the user wanted no compositions left. If verification fails, fix the
wiring or restore paths (from git if tracked) before reporting success.

After any doc/source deletion, check for stale live references (history log
excluded):

```bash
grep -RIn --exclude-dir=node_modules --exclude-dir=.git --exclude=VIDEO_LOG.md \
  -E "<deleted entry/voice/slug names>" src scripts package.json README.md AGENTS.md || true
```

Fix remaining references in live files; do not touch `VIDEO_LOG.md`.

Show after-sizes:

```bash
du -sh out .git/lfs public/narration src/videos 2>/dev/null
```

Report: files/folders deleted per category, source wiring updated, stale doc
updates, MB freed, remaining `out/` size, and verification results. If tracked
files were deleted, add this suggestion verbatim and do not run it:

```
To shrink repository storage, stage removals, commit, then prune:
  git rm -- <deleted tracked paths>
  git commit -m "chore: prune old renders"
  git lfs prune
```

If nothing was old enough to delete, say so and that no space was freed.
