#!/usr/bin/env node

/**
 * Snapshot CLI — Terminal screenshot generator
 *
 * Entry point for the `snapshot` command.
 */

import { main } from '../src/index.js';

const exitCode = await main(process.argv);
process.exit(exitCode);
