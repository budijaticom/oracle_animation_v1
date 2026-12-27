/**
 * Prints the current font configuration used across the toolkit.
 * Usage: npm run fonts
 *
 * The single source of truth for Inter is src/lib/fonts.ts:
 * edit the `weights` / `subsets` arrays there, never in individual videos.
 */
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const fontsPath = resolve(process.cwd(), 'src/lib/fonts.ts');
const src = readFileSync(fontsPath, 'utf8');

const weights = (src.match(/weights:\s*\[([^\]]+)\]/) ?? [])[1]?.trim() ?? 'N/A';
const subsets = (src.match(/subsets:\s*\[([^\]]+)\]/) ?? [])[1]?.trim() ?? 'N/A';

console.log('Font config — Inter (via @remotion/google-fonts)');
console.log('  File        :', fontsPath);
console.log('  Weights     :', weights);
console.log('  Subsets     :', subsets);
console.log('  Fallback    : Helvetica Neue, Segoe UI, DejaVu Sans, sans-serif');
console.log('');
console.log('To change: edit weights/subsets in src/lib/fonts.ts, then render.');
console.log('Note: Inter is fetched from Google Fonts at render time (needs network).');
