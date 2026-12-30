// Renders every asset sheet to out/gallery/. Extra flags are passed to Remotion.
import {execFileSync} from 'node:child_process';

for (const id of ['CharacterSheet', 'People', 'Places', 'Props', 'Others', 'Rigs', 'KidsCast', 'Gradient', 'Emoji']) {
  execFileSync('npx', ['remotion', 'still', 'src/sheet/index.tsx', id, `out/gallery/${id}.png`, ...process.argv.slice(2)], {stdio: 'inherit'});
}
execFileSync('npx', ['remotion', 'render', 'src/sheet/index.tsx', 'MotionDemo', 'out/gallery/MotionDemo.mp4', ...process.argv.slice(2)], {stdio: 'inherit'});
execFileSync('npx', ['remotion', 'still', 'src/sheet/index.tsx', 'MotionHelpers', 'out/gallery/MotionHelpers.png', '--frame=75', ...process.argv.slice(2)], {stdio: 'inherit'});
