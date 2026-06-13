/**
 * End-to-end integration test
 */
import { tokenize, stripAnsi } from '../src/ansi-parser.js';
import { render } from '../src/renderer.js';
import { listThemes, getTheme } from '../src/themes.js';
import { runCommand } from '../src/runner.js';
import { detectWidth, commandTitle } from '../src/utils.js';

let passed = 0;
let failed = 0;

function assert(condition, msg) {
  if (condition) {
    console.log(`  ✅ ${msg}`);
    passed++;
  } else {
    console.log(`  ❌ ${msg}`);
    failed++;
  }
}

console.log('\n🔍 ANSI Parser');
const segments = tokenize('\x1b[1m\x1b[31mBold Red\x1b[0m \x1b[32mGreen\x1b[0m');
assert(segments.length === 3, 'Tokenizes ANSI text');
assert(segments[0].bold === true, 'Bold style');
assert(segments[0].color === '#cc0000', 'Red color');
assert(segments[1].text === ' ', 'Space between');
assert(segments[2].color === '#00cc00', 'Green color');

console.log('\n🔍 Strip ANSI');
assert(stripAnsi('\x1b[31mtest\x1b[0m') === 'test', 'Strips ANSI codes');

console.log('\n🔍 Themes');
const themes = listThemes();
assert(themes.length === 5, '5 themes available');
for (const t of themes) {
  const theme = getTheme(t.name);
  assert(theme.name === t.name, `Theme "${t.name}" loads correctly`);
}

console.log('\n🔍 Renderer');
const svg = render(segments, { title: 'test', width: 40 });
assert(svg.includes('<svg'), 'Generates SVG');
assert(svg.includes('Bold Red'), 'Contains styled text');
assert(svg.includes('Green'), 'Contains green text');
assert(svg.includes('font-weight="bold"'), 'Has bold styling');
assert(svg.includes('#cc0000'), 'Has red color');
assert(svg.includes('#00cc00'), 'Has green color');
assert(svg.includes('#ff5f57'), 'Has close button');
assert(svg.includes('#ffbd2e'), 'Has minimize button');
assert(svg.includes('#28c840'), 'Has maximize button');
assert(svg.includes('test'), 'Has window title');

console.log('\n🔍 Runner');
const result = runCommand('echo "hello world"');
assert(result.stdout.trim() === 'hello world', 'Runs command');
assert(result.exitCode === 0, 'Exit code 0');

const errResult = runCommand('exit 1', 5000);
assert(errResult.exitCode === 1, 'Non-zero exit code');

console.log('\n🔍 Utils');
assert(detectWidth() > 0, 'Detects terminal width');
assert(commandTitle('echo hello') === 'echo hello', 'Short title');
assert(commandTitle('a'.repeat(50)).length <= 40, 'Truncated title');

console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
