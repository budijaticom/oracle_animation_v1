// Fails when a paired limb colour is hardcoded instead of derived.
//
// Bug this guards: Toddler and Preschool coloured the back pant leg with a
// fixed hex while the shorts and front leg used the `bottom` prop, so a
// scene that set bottom to blue got blue shorts, one red leg and one blue
// leg. Both legs of a pair must come from one base colour; the back leg or
// sleeve may only be darken(base, 'soft'), the same hue. See AGENTS.md
// "Pants and paired colours".
import {readFileSync, readdirSync} from 'node:fs';

const patterns = [
  // colour={i ? bottom : '#b8432d'} and friends
  {re: /(?:colour|color)=\{[^}]*\?[^}]*:\s*['"]#/, why: 'paired limb colour hardcoded in a ternary'},
  // const pants = back ? PALETTE.pantsShade : PALETTE.pants
  {re: /\bback\s*\?\s*[A-Z][A-Z_]*\.\w*[Ss]hade\b/, why: 'back limb uses a fixed palette shade instead of darken(base)'},
];

const failures = [];
for (const file of readdirSync('src/characters')) {
  if (!file.endsWith('.tsx')) continue;
  const lines = readFileSync(`src/characters/${file}`, 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const {re, why} of patterns) {
      if (re.test(line)) failures.push(`src/characters/${file}:${i + 1}: ${why}\n  ${line.trim()}`);
    }
  });
}
if (failures.length) {
  console.error(`Hardcoded paired colours found. Derive the back limb with darken(base, 'soft'):\n${failures.join('\n')}`);
  process.exit(1);
}
console.log('Paired limb colours all derive from one base colour.');
