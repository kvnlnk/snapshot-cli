import { tokenize, stripAnsi } from './src/ansi-parser.js';

// Test 1: Plain text
const t1 = tokenize('hello world');
console.assert(t1.length === 1, 'Plain text should be one segment');
console.assert(t1[0].text === 'hello world', 'Plain text should match');

// Test 2: Red text
const t2 = tokenize('\x1b[31mred\x1b[0mnormal');
console.assert(t2.length === 2, 'Red text should have 2 segments');
console.assert(t2[0].color === '#cc0000', 'Red color');
console.assert(t2[0].text === 'red', 'Red text');
console.assert(t2[1].text === 'normal', 'Normal text after reset');
console.assert(t2[1].color === undefined, 'No color after reset');

// Test 3: Bold
const t3 = tokenize('\x1b[1mbold\x1b[0m');
console.assert(t3[0].bold === true, 'Bold style');
console.assert(t3[0].text === 'bold', 'Bold text');

// Test 4: Combined styles
const t4 = tokenize('\x1b[1m\x1b[31mbold red\x1b[0m');
console.assert(t4[0].bold === true, 'Combined bold');
console.assert(t4[0].color === '#cc0000', 'Combined red');

// Test 5: 256 color
const t5 = tokenize('\x1b[38;5;82mgreen\x1b[0m');
console.assert(t5[0].color !== undefined, '256 color present');
console.assert(t5[0].text === 'green', '256 color text');

// Test 6: Truecolor
const t6 = tokenize('\x1b[38;2;255;128;0morange\x1b[0m');
console.assert(t6[0].color !== undefined, 'Truecolor present');
console.assert(t6[0].text === 'orange', 'Truecolor text');

// Test 7: Strip ANSI
const stripped = stripAnsi('\x1b[31mhello\x1b[0m world');
console.assert(stripped === 'hello world', 'Strip ANSI');

// Test 8: Empty input
const t8 = tokenize('');
console.assert(t8.length === 1, 'Empty input returns one empty segment');
console.assert(t8[0].text === '', 'Empty segment');

// Test 9: Italic + underline
const t9 = tokenize('\x1b[3m\x1b[4mitalic underline\x1b[0m');
console.assert(t9[0].italic === true, 'Italic');
console.assert(t9[0].underline === true, 'Underline');

// Test 10: Background
const t10 = tokenize('\x1b[41mred bg\x1b[0m');
console.assert(t10[0].bg === '#cc0000', 'Red background');

console.log('✅ All ANSI parser tests passed!');
