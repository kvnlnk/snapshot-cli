/**
 * Utility functions for snapshot-cli
 */

/**
 * Auto-detect terminal width. Falls back to 80.
 * @returns {number}
 */
export function detectWidth() {
  return process.stdout.columns || 80;
}

/**
 * Generate a default window title from a command string.
 * @param {string} cmd
 * @returns {string}
 */
export function commandTitle(cmd) {
  // Truncate long commands
  if (cmd.length > 40) {
    return cmd.slice(0, 37) + '...';
  }
  return cmd;
}

/**
 * Format file size for display
 */
export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
