/**
 * Command runner — executes a shell command and captures its output.
 */

import { execSync } from 'child_process';

/**
 * Run a command and return its stdout + stderr combined.
 * @param {string} cmd - The command to run
 * @param {number} [timeout=15000] - Timeout in ms
 * @returns {{ stdout: string, exitCode: number }}
 */
export function runCommand(cmd, timeout = 15000) {
  try {
    const stdout = execSync(cmd, {
      encoding: 'utf-8',
      timeout,
      maxBuffer: 1024 * 1024, // 1MB
      windowsHide: true,
    });
    return { stdout, exitCode: 0 };
  } catch (err) {
    if (err.stdout) {
      // Command ran but returned non-zero exit code
      return {
        stdout: err.stdout + (err.stderr ? `\n${err.stderr}` : ''),
        exitCode: err.status || 1,
      };
    }
    // Command failed to run
    return {
      stdout: `Error: ${err.message}`,
      exitCode: 1,
    };
  }
}
