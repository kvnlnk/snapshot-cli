/**
 * ANSI Escape Code Tokenizer
 *
 * Parses ANSI SGR (Select Graphic Rendition) codes from a string and
 * returns an array of styled text segments.
 *
 * Supports:
 * - Standard 16 colors (30-37, 40-47, 90-97, 100-107)
 * - 256 color extension (38;5;n, 48;5;n)
 * - Truecolor (38;2;r;g;b, 48;2;r;g;b)
 * - Styles: bold (1), dim (2), italic (3), underline (4), inverse (7), hidden (8)
 * - Reset (0)
 */

const ANSI_SEQUENCE = /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?(?:\d{1,3}(?:;\d{1,3})*)?[0-9A-ORZcf-nqry=><]/g;
const SGR_SEQUENCE = /^\u001b\[([\d;]*)m/;

const ANSI_COLORS = {
  // Standard foreground (30-37)
  30: { color: '#000000' }, // Black
  31: { color: '#cc0000' }, // Red
  32: { color: '#00cc00' }, // Green
  33: { color: '#cccc00' }, // Yellow
  34: { color: '#0000cc' }, // Blue
  35: { color: '#cc00cc' }, // Magenta
  36: { color: '#00cccc' }, // Cyan
  37: { color: '#e5e5e5' }, // White
  // Bright foreground (90-97)
  90: { color: '#666666' }, // Bright Black (Gray)
  91: { color: '#ff5555' }, // Bright Red
  92: { color: '#55ff55' }, // Bright Green
  93: { color: '#ffff55' }, // Bright Yellow
  94: { color: '#5555ff' }, // Bright Blue
  95: { color: '#ff55ff' }, // Bright Magenta
  96: { color: '#55ffff' }, // Bright Cyan
  97: { color: '#ffffff' }, // Bright White
  // Standard background (40-47)
  40: { bg: '#000000' },
  41: { bg: '#cc0000' },
  42: { bg: '#00cc00' },
  43: { bg: '#cccc00' },
  44: { bg: '#0000cc' },
  45: { bg: '#cc00cc' },
  46: { bg: '#00cccc' },
  47: { bg: '#e5e5e5' },
  // Bright background (100-107)
  100: { bg: '#666666' },
  101: { bg: '#ff5555' },
  102: { bg: '#55ff55' },
  103: { bg: '#ffff55' },
  104: { bg: '#5555ff' },
  105: { bg: '#ff55ff' },
  106: { bg: '#55ffff' },
  107: { bg: '#ffffff' },
};

/** Map of 216 colors (6x6x6 cube) for 256-color mode */
function color256(n) {
  if (n < 16) {
    // Standard + bright colors
    const std = [0x00, 0x00, 0x00, 0x80, 0x80, 0x80, 0x00, 0x00,
                 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00];
    // Just map to approximate ANSI standard colors
    const map = [
      '#000000', '#cc0000', '#00cc00', '#cccc00',
      '#0000cc', '#cc00cc', '#00cccc', '#e5e5e5',
      '#666666', '#ff5555', '#55ff55', '#ffff55',
      '#5555ff', '#ff55ff', '#55ffff', '#ffffff',
    ];
    return map[n] || '#000000';
  }
  if (n < 232) {
    // 6x6x6 color cube
    n -= 16;
    const r = (n / 36) | 0;
    const g = ((n / 6) | 0) % 6;
    const b = n % 6;
    const toHex = (v) => {
      const c = v === 0 ? 0 : v * 40 + 55;
      return c.toString(16).padStart(2, '0');
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }
  // Grayscale (232-255)
  const gray = Math.round(((n - 232) / 23) * 255);
  const h = gray.toString(16).padStart(2, '0');
  return `#${h}${h}${h}`;
}

/**
 * Parse an ANSI code number and apply to state
 */
function applyAnsiCode(state, code) {
  if (code === 0) {
    // Reset all
    state.bold = false;
    state.dim = false;
    state.italic = false;
    state.underline = false;
    state.inverse = false;
    state.hidden = false;
    state.color = undefined;
    state.bg = undefined;
    return;
  }
  if (code === 1) { state.bold = true; return; }
  if (code === 2) { state.dim = true; return; }
  if (code === 3) { state.italic = true; return; }
  if (code === 4) { state.underline = true; return; }
  if (code === 7) { state.inverse = true; return; }
  if (code === 8) { state.hidden = true; return; }
  if (code === 22) { state.bold = false; state.dim = false; return; }
  if (code === 23) { state.italic = false; return; }
  if (code === 24) { state.underline = false; return; }
  if (code === 27) { state.inverse = false; return; }
  if (code === 28) { state.hidden = false; return; }
  if (code === 39) { state.color = undefined; return; }
  if (code === 49) { state.bg = undefined; return; }

  // Standard/bright foreground
  if ((code >= 30 && code <= 37) || (code >= 90 && code <= 97)) {
    const entry = ANSI_COLORS[code];
    state.color = entry.color;
    return;
  }
  // Standard/bright background
  if ((code >= 40 && code <= 47) || (code >= 100 && code <= 107)) {
    const entry = ANSI_COLORS[code];
    state.bg = entry.bg;
    return;
  }
  // 38 = foreground extension (256 or truecolor)
  // 48 = background extension (256 or truecolor)
  // These are handled as multi-code sequences in the parser
}

/**
 * Parse escape codes from remaining params array
 */
function parseExtensionCodes(state, params, startIdx, isFg) {
  const mode = parseInt(params[startIdx]);
  if (mode === 5 && params.length > startIdx + 1) {
    // 256 color
    const n = parseInt(params[startIdx + 1]);
    const hex = color256(n);
    if (isFg) state.color = hex;
    else state.bg = hex;
    return 2;
  }
  if (mode === 2 && params.length > startIdx + 3) {
    // Truecolor
    const r = parseInt(params[startIdx + 1]);
    const g = parseInt(params[startIdx + 2]);
    const b = parseInt(params[startIdx + 3]);
    if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
      const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
      if (isFg) state.color = hex;
      else state.bg = hex;
    }
    return 4;
  }
  return 1;
}

/**
 * Parse a full ANSI SGR escape sequence
 */
function parseSGR(seq, state) {
  const match = seq.match(SGR_SEQUENCE);
  if (!match) return;
  const paramsStr = match[1];
  if (!paramsStr) {
    // ESC[m is equivalent to ESC[0m (reset)
    applyAnsiCode(state, 0);
    return;
  }
  const params = paramsStr.split(';');
  let i = 0;
  while (i < params.length) {
    const code = parseInt(params[i]);
    if (isNaN(code)) { i++; continue; }

    if (code === 38) {
      i += 1 + parseExtensionCodes(state, params, i + 1, true);
      continue;
    }
    if (code === 48) {
      i += 1 + parseExtensionCodes(state, params, i + 1, false);
      continue;
    }
    applyAnsiCode(state, code);
    i++;
  }
}

/**
 * Tokenize a string with ANSI codes into an array of styled segments.
 *
 * @param {string} input - Raw text possibly containing ANSI escape sequences
 * @returns {Array<{text: string, color?: string, bg?: string, bold?: boolean, italic?: boolean, underline?: boolean, dim?: boolean, inverse?: boolean, hidden?: boolean}>}
 */
export function tokenize(input) {
  if (!input) return [{ text: '' }];

  const segments = [];
  const state = {
    bold: false,
    dim: false,
    italic: false,
    underline: false,
    inverse: false,
    hidden: false,
    color: undefined,
    bg: undefined,
  };

  // Save initial state
  let currentState = { ...state };
  let lastIndex = 0;

  // We need to find all ANSI sequences and split the text around them
  const regex = new RegExp(ANSI_SEQUENCE.source, 'g');
  let match;

  while ((match = regex.exec(input)) !== null) {
    const seq = match[0];
    const textBefore = input.slice(lastIndex, match.index);

    if (textBefore) {
      segments.push({ text: textBefore, ...currentState });
    }

    // Parse the ANSI sequence
    if (seq.endsWith('m')) {
      parseSGR(seq, state);
    }
    // Non-SGR sequences are ignored (cursor movements, etc.)

    currentState = { ...state };
    lastIndex = match.index + seq.length;
  }

  // Remaining text
  const remaining = input.slice(lastIndex);
  if (remaining) {
    segments.push({ text: remaining, ...currentState });
  }

  return segments;
}

/**
 * Strip all ANSI escape sequences from a string, returning plain text.
 * @param {string} input
 * @returns {string}
 */
export function stripAnsi(input) {
  return input.replace(ANSI_SEQUENCE, '');
}
