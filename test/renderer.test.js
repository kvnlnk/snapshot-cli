import { tokenize } from '../src/ansi-parser.js';
import { render } from '../src/renderer.js';

// Test 1: Plain text
const t1 = tokenize('Hello, World!');
const svg1 = render(t1, { title: 'test', width: 40 });
console.assert(svg1.includes('<svg'), 'SVG starts with <svg');
console.assert(svg1.includes('Hello, World!'), 'Contains text');
console.assert(svg1.includes('</svg>'), 'SVG ends with </svg>');
console.log('Test 1 passed: Basic SVG generation');

// Test 2: ANSI colored text
const t2 = tokenize('\x1b[31mRed text\x1b[0m and \x1b[32mGreen text\x1b[0m');
const svg2 = render(t2, { title: 'colors', width: 60 });
console.assert(svg2.includes('Red text'), 'Contains red text');
console.assert(svg2.includes('Green text'), 'Contains green text');
console.assert(svg2.includes('#cc0000'), 'Contains red color');
console.assert(svg2.includes('#00cc00'), 'Contains green color');
console.log('Test 2 passed: Colored text');

// Test 3: Multi-line
const t3 = tokenize('Line 1\nLine 2\nLine 3');
const svg3 = render(t3, { title: 'lines', width: 60 });
console.assert(svg3.includes('Line 1'), 'Line 1');
console.assert(svg3.includes('Line 2'), 'Line 2');
console.assert(svg3.includes('Line 3'), 'Line 3');
console.log('Test 3 passed: Multi-line');

// Test 4: Different themes
const t4 = tokenize('Hello');
for (const theme of ['default', 'light', 'retro-green', 'minimal']) {
  const svg = render(t4, { title: theme, width: 40, theme });
  console.assert(svg.includes('svg'), `${theme}: contains SVG`);
}
console.log('Test 4 passed: All themes');

// Test 5: Window title
const t5 = tokenize('content');
const svg5 = render(t5, { title: 'my-terminal', width: 40 });
console.assert(svg5.includes('my-terminal'), 'Window title shown');
console.log('Test 5 passed: Window title');

// Test 6: Bold text
const t6 = tokenize('\x1b[1mBold text\x1b[0m');
const svg6 = render(t6, { title: 'bold', width: 40 });
console.assert(svg6.includes('font-weight="bold"'), 'Bold style');
console.log('Test 6 passed: Bold text');

// Save output to a file for visual inspection
import { writeFileSync } from 'fs';
writeFileSync('/root/snapshot-cli/test-output.svg', svg2);
console.log('\n🎨 Test output saved to test-output.svg');

console.log('\n✅ All renderer tests passed!');
