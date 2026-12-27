import {generateVideo} from '../src/lib/kinetic-gen';
import type {Narration} from '../src/audio/types';
import narrationJson from '../public/narration/vecdb/narration.json';

const narration = narrationJson as Narration;

const {beats, sfx, clauses} = generateVideo({
  words: narration.words,
  beats: [
    {label: 'The problem', no: '01 / 07', clause: [0, 0], blocks: [
      {kind: 'kicker', text: 'SEARCH ENGINES', badge: 'Q'},
      {kind: 'head', text: 'MATCH EXACT WORDS', size: 84},
      {kind: 'head', text: '— that’s the old way —', size: 40, accent: true},
    ]},
    {label: 'The gap', no: '02 / 07', clause: [1, 1], blocks: [
      {kind: 'head', text: 'BUT MEANING', size: 84},
      {kind: 'head', text: "ISN'T A SINGLE WORD", size: 64},
      {kind: 'head', text: 'So a keyword search misses it.', size: 34, accent: true, mt: 24},
    ]},
    {label: 'The idea', no: '03 / 07', clause: [2, 3], blocks: [
      {kind: 'head', text: 'A VECTOR DB', size: 84},
      {kind: 'head', text: 'TURNS EACH IDEA', size: 56},
      {kind: 'head', text: 'INTO NUMBERS', size: 56},
      {kind: 'head', text: 'similar meanings sit close', size: 36, accent: true, mt: 24},
    ]},
    {label: 'The example', no: '04 / 07', clause: [4, 6], blocks: [
      {kind: 'head', text: 'ASK:', size: 48},
      {kind: 'head', text: '“movies like Dune”', size: 64, accent: true},
    ]},
    {label: 'Any modality', no: '05 / 07', clause: [7, 8], blocks: [
      {kind: 'head', text: 'IMAGES · AUDIO · TEXT', size: 72},
      {kind: 'rows', rows: [
        {no: '01', label: 'ALL BECOME POINTS'},
        {no: '02', label: 'YOU CAN COMPARE THEM'},
        {no: '03', label: 'BY MEANING'},
      ]},
    ]},
    {label: 'Payoff', no: '06 / 07', clause: [9, 9], blocks: [
      {kind: 'head', text: 'YOU’RE SEARCHING', size: 84},
      {kind: 'head', text: 'MEANING ITSELF.', size: 104, accent: true},
    ]},
    {label: 'The point', no: '07 / 07', clause: [10, 11], blocks: [
      {kind: 'head', text: 'THAT’S HOW AI', size: 72},
      {kind: 'head', text: 'REMEMBERS, RELATES,', size: 56},
      {kind: 'head', text: 'AND PULLS UP THE RIGHT', size: 56},
      {kind: 'head', text: 'CONTEXT INSTANTLY.', size: 64, accent: true},
    ]},
    {label: 'Save this', no: '— / —', silent: true, hold: 5.4, blocks: [
      {kind: 'head', text: 'VECTOR DB:', size: 72},
      {kind: 'head', text: 'SEARCH BY MEANING,', size: 56},
      {kind: 'head', text: 'NOT JUST WORDS.', size: 56, accent: true},
    ]},
  ],
});

console.log('clauses:', clauses.map((c) => c.start.toFixed(2) + '-' + c.end.toFixed(2)).join('  '));
console.log();
for (const b of beats) {
  console.log(`beat [${b.start.toFixed(2)}-${b.end.toFixed(2)}] ${b.label ?? ''} ${b.no ?? ''}`);
  for (const blk of b.body as any[]) {
    if (blk.kind === 'head') console.log(`   head at=${blk.at} "${blk.text}" size=${blk.size}`);
    else if (blk.kind === 'rows') console.log(`   rows: ${(blk.rows as any[]).map((r) => r.label + '@' + r.at).join(', ')}`);
    else if (blk.kind === 'kicker') console.log(`   kicker at=${blk.at} "${blk.text}"`);
    else console.log(`   ${blk.kind}`);
  }
}
console.log();
console.log('sfx cues:');
for (const s of sfx) console.log(`  ${s.at}s ${s.name} @${s.volume}`);
