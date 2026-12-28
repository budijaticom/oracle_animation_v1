/**
 * Prints the current font configuration used across the toolkit.
 * Usage: npm run fonts
 *
 * The single source of truth for Inter is src/lib/fonts.ts:
 * edit the @fontsource imports there, never in individual videos.
 */
import {execSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const fontsPath = resolve(process.cwd(), 'src/lib/fonts.ts');
const src = readFileSync(fontsPath, 'utf8');

const weights = [...src.matchAll(/@fontsource\/inter\/latin-(\d+)\.css/g)].map((m) => m[1]);

let monoOk = false;
try {
  execSync('fc-list -q "DejaVu Sans Mono"', {stdio: 'ignore'});
  monoOk = true;
} catch {
  monoOk = false;
}

console.log('Font config — Inter (bundled via @fontsource/inter, works offline)');
console.log('  File        :', fontsPath);
console.log('  Weights     :', weights.join(', ') || 'N/A');
console.log('  Family name : Inter');
console.log('  Mono        : DejaVu Sans Mono —', monoOk ? 'installed on this system' : 'NOT FOUND (mono labels fall back to a generic mono)');
console.log('');
console.log('To change: edit the @fontsource imports in src/lib/fonts.ts, then render.');
console.log('No network needed at render time — Inter ships in node_modules.');
