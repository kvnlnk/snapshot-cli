/**
 * Snapshot CLI — Main orchestrator
 *
 * Takes CLI options, reads input (command/file/stdin), parses ANSI,
 * generates SVG, and writes output.
 */

import { createCLI } from './cli.js';
import { tokenize, stripAnsi } from './ansi-parser.js';
import { render } from './renderer.js';
import { listThemes } from './themes.js';
import { runCommand } from './runner.js';
import { detectWidth, commandTitle } from './utils.js';
import { readFileSync, writeFileSync } from 'fs';

/**
 * Main entry point
 */
export async function main(argv) {
  const program = createCLI();
  program.parse(argv);

  const opts = program.opts();

  // Handle --list-themes
  if (opts.listThemes) {
    const themes = listThemes();
    console.log('Available themes:\n');
    for (const t of themes) {
      console.log(`  ${t.name.padEnd(16)} ${t.label}`);
    }
    return 0;
  }

  // Get input text
  let inputText = '';
  let inputSource = '';

  if (opts.cmd) {
    // Run command
    const result = runCommand(opts.cmd);
    inputText = result.stdout;
    inputSource = opts.cmd;
  } else if (opts.file) {
    // Read from file
    try {
      inputText = readFileSync(opts.file, 'utf-8');
      inputSource = opts.file;
    } catch (err) {
      console.error(`Error reading file: ${err.message}`);
      return 1;
    }
  } else if (!process.stdin.isTTY) {
    // Read from stdin (pipe)
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    inputText = Buffer.concat(chunks).toString('utf-8');
    inputSource = 'stdin';
  } else {
    console.error('No input provided. Use --cmd, --file, or pipe input to stdin.');
    console.error('Examples:');
    console.error('  snapshot --cmd "ls -la"');
    console.error('  snapshot --file output.txt');
    console.error('  echo "hello" | snapshot');
    program.help();
    return 1;
  }

  // Auto-detect title if not provided
  const title = opts.title || commandTitle(inputSource);

  // Strip ANSI if requested
  const textForParsing = opts.ansi === false ? stripAnsi(inputText) : inputText;

  // Tokenize ANSI sequences
  const segments = tokenize(textForParsing);

  // Determine width
  const width = opts.width || detectWidth();

  // Generate SVG
  const svg = render(segments, {
    theme: opts.theme,
    title,
    width,
  });

  // Write output
  if (opts.output && !opts.stdout) {
    try {
      writeFileSync(opts.output, svg, 'utf-8');
      console.error(`SVG written to ${opts.output}`);
    } catch (err) {
      console.error(`Error writing file: ${err.message}`);
      return 1;
    }
  } else {
    // Write to stdout
    process.stdout.write(svg);
  }

  return 0;
}
