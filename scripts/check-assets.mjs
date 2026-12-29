// Fails when an asset file or export is missing from ASSETS.md.
import {readFileSync, readdirSync} from 'node:fs';

const catalog = readFileSync('ASSETS.md', 'utf8');
const missing = [];
for (const dir of ['characters', 'props', 'backgrounds', 'motion']) {
  for (const file of readdirSync(`src/${dir}`)) {
    const source = readFileSync(`src/${dir}/${file}`, 'utf8');
    const names = [...source.matchAll(/^export const ([A-Za-z]\w*)/gm)].map((m) => m[1]);
    const byDefault = source.match(/^export default (\w+)/m);
    if (byDefault) names.push(byDefault[1]);
    for (const name of new Set(names)) {
      // ALL_CAPS exports are palettes and constants, not assets.
      if (!/^[A-Z_]+$/.test(name) && !catalog.includes(`\`${name}\``)) missing.push(`src/${dir}/${file}: ${name}`);
    }
  }
}
if (missing.length) {
  console.error(`Not in ASSETS.md:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}
console.log('ASSETS.md lists every asset.');
