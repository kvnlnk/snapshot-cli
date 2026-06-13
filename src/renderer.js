/**
 * SVG Renderer — Generates styled terminal screenshot SVGs.
 *
 * Takes parsed ANSI segments + theme and produces a complete SVG string.
 * Pure string-based generation — no DOM, no Puppeteer.
 */

import { getTheme } from './themes.js';

// Character width estimation (approximate monospace)
const CHAR_WIDTH = 8.4;
const CHAR_HEIGHT = 21;

/**
 * Escape XML special characters
 */
function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Convert hex color to rgba
 */
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * Generate window chrome SVG elements
 */
function generateChrome(theme, width, title) {
  const { window: w } = theme;
  const parts = [];

  // Shadow
  if (w.shadow && w.shadow !== 'transparent') {
    const shadowBlur = 12;
    parts.push(`  <filter id="shadow" x="-5%" y="-5%" width="115%" height="115%">
    <feDropShadow dx="${w.shadowOffset}" dy="${w.shadowOffset}" stdDeviation="${shadowBlur}" flood-color="${w.shadow}" flood-opacity="0.5"/>
  </filter>`);
  }

  // Main window rect
  const borderRadius = w.borderRadius || 8;
  parts.push(`  <rect x="0" y="0" width="${width}" height="100%" rx="${borderRadius}" fill="${theme.terminal.background}" stroke="${w.border || 'none'}" stroke-width="${w.border && w.border !== 'transparent' ? 1 : 0}" filter="${w.shadow && w.shadow !== 'transparent' ? 'url(#shadow)' : 'none'}"/>`);

  // Title bar
  const titleBarHeight = 36;
  if (w.titleBar && w.titleBar !== 'transparent') {
    parts.push(`  <rect x="0" y="0" width="${width}" height="${titleBarHeight}" rx="${borderRadius}" fill="${w.titleBar}"/>
    <rect x="0" y="${titleBarHeight - borderRadius}" width="${width}" height="${borderRadius}" fill="${w.titleBar}"/>`);
  }

  // Traffic light buttons (macOS-style)
  const buttonY = 12;
  const buttonRadius = 6;
  const buttons = [
    { cx: 20, fill: '#ff5f57' },  // Close (red)
    { cx: 38, fill: '#ffbd2e' },  // Minimize (yellow)
    { cx: 56, fill: '#28c840' },  // Maximize (green)
  ];
  for (const btn of buttons) {
    parts.push(`  <circle cx="${btn.cx}" cy="${buttonY}" r="${buttonRadius}" fill="${btn.fill}" opacity="0.9"/>`);
  }

  // Title text
  if (title) {
    parts.push(`  <text x="${width / 2}" y="22" font-family="${theme.font.family}" font-size="12" fill="${w.titleText}" text-anchor="middle" dominant-baseline="middle">${escapeXml(title)}</text>`);
  }

  return parts.join('\n');
}

/**
 * Generate text content with ANSI-colored segments.
 * Uses <tspan> elements for inline text styling.
 */
function generateText(segments, theme, maxWidth, startY) {
  const parts = [];
  const fontFamily = theme.font.family;
  const fontSize = theme.font.size;
  const lineHeight = fontSize * theme.font.lineHeight;
  const padding = theme.terminal.padding;
  const maxChars = Math.floor((maxWidth - padding * 2) / CHAR_WIDTH);
  const defaultColor = theme.defaultColor;
  const defaultBg = theme.defaultBg;

  let x = padding;
  let y = startY;
  let currentLineParts = [];

  function flushLine() {
    if (currentLineParts.length > 0) {
      const lineStr = currentLineParts.join('');
      parts.push(`    <text x="${padding}" y="${y}" font-family="${fontFamily}" font-size="${fontSize}" dominant-baseline="hanging">${lineStr}</text>`);
      currentLineParts = [];
    }
    y += lineHeight;
  }

  function buildTspan(seg) {
    const attrs = [];
    const color = seg.color || defaultColor;
    const bg = seg.bg || undefined;

    attrs.push(`fill="${color}"`);
    if (bg) {
      attrs.push(`fill-opacity="1"`);
    }
    if (seg.bold) attrs.push('font-weight="bold"');
    if (seg.italic) attrs.push('font-style="italic"');
    if (seg.underline) attrs.push('text-decoration="underline"');

    let text = escapeXml(seg.text);

    // Handle background via <tspan background-color> or a rect behind
    if (bg) {
      // Use inline SVG background highlight via rect behind
      // For now, use text-decoration for simple background indication
      return `<tspan ${attrs.join(' ')}>${text}</tspan>`;
    }

    return `<tspan ${attrs.join(' ')}>${text}</tspan>`;
  }

  for (const seg of segments) {
    const text = seg.text;
    if (!text) continue;

    // Handle newlines
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) {
        // Flush current line
        flushLine();
      }

      const line = lines[i];
      if (!line) continue;

      // Word wrap if needed
      if (line.length > maxChars) {
        // Wrap long lines
        for (let j = 0; j < line.length; j += maxChars) {
          if (j > 0) flushLine();
          const chunk = line.slice(j, j + maxChars);
          currentLineParts.push(buildTspan({ ...seg, text: chunk }));
        }
      } else {
        currentLineParts.push(buildTspan(seg));
      }
    }
  }

  // Flush last line
  flushLine();

  return {
    svg: parts.join('\n'),
    height: y - startY + padding,
  };
}

/**
 * Generate a complete terminal screenshot SVG.
 *
 * @param {Array<{text: string, color?: string, bg?: string, bold?: boolean, italic?: boolean, underline?: boolean}>} segments - Parsed ANSI segments
 * @param {object} options
 * @param {string} [options.theme='default'] - Theme name
 * @param {string} [options.title='terminal'] - Window title
 * @param {number} [options.width=80] - Terminal width in characters
 * @param {number} [options.height] - Fixed height in chars (auto if not set)
 * @returns {string} - Complete SVG document
 */
export function render(segments, options = {}) {
  const theme = getTheme(options.theme || 'default');
  const title = options.title || 'terminal';
  const cols = options.width || 80;
  const padding = theme.terminal.padding;
  const titleBarHeight = 36;

  // Calculate SVG dimensions
  const svgWidth = Math.round(cols * CHAR_WIDTH + padding * 2);
  const minHeight = titleBarHeight + padding * 2 + CHAR_HEIGHT;

  // Generate text
  const textResult = generateText(segments, theme, svgWidth, titleBarHeight + padding);

  const svgHeight = Math.max(minHeight, titleBarHeight + padding + textResult.height + padding);

  // Compile SVG
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&amp;display=swap');
    </style>
  </defs>
  <!-- Terminal window background and chrome -->
${generateChrome(theme, svgWidth, title)}
  <!-- Terminal content -->
${textResult.svg}
</svg>`;

  return svg;
}
