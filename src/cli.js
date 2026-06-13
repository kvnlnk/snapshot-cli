/**
 * CLI setup with Commander
 */

import { Command } from 'commander';
import { listThemes } from './themes.js';
import { detectWidth } from './utils.js';

export function createCLI() {
  const program = new Command();

  program
    .name('snapshot')
    .description('Generate styled terminal screenshots as SVG')
    .version('0.1.0');

  program
    .option('-c, --cmd <command>', 'Run a shell command and capture its output')
    .option('-f, --file <path>', 'Read input from a text file')
    .option('-o, --output <path>', 'Write SVG output to file (default: stdout)')
    .option('-t, --theme <name>', 'Terminal theme (default: "default")', 'default')
    .option('-w, --width <chars>', 'Terminal width in characters', parseInt, detectWidth())
    .option('--title <text>', 'Window title bar text')
    .option('--stdout', 'Force output to stdout even with --output')
    .option('--list-themes', 'List available themes and exit')
    .option('--no-ansi', 'Strip ANSI codes from input (treat as plain text)');

  return program;
}
