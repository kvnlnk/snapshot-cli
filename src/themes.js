/**
 * Terminal themes for snapshot SVG output.
 * Each theme defines colors for the window chrome, background, and text.
 */

const themes = {
  default: {
    name: 'default',
    label: 'Default (Dark)',
    // Window chrome
    window: {
      titleBar: '#2d2d2d',
      titleText: '#cccccc',
      border: '#1a1a1a',
      shadow: 'rgba(0,0,0,0.5)',
      shadowOffset: 4,
      borderRadius: 8,
    },
    // Terminal background
    terminal: {
      background: '#1e1e1e',
      padding: 16,
    },
    // Font settings
    font: {
      family: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Courier New', monospace",
      size: 14,
      lineHeight: 1.5,
    },
    // Scroll indicator
    scroll: {
      visible: false,
      color: '#444444',
      width: 8,
    },
    // Default text color
    defaultColor: '#d4d4d4',
    // Default background color
    defaultBg: '#1e1e1e',
  },

  light: {
    name: 'light',
    label: 'Light',
    window: {
      titleBar: '#f0f0f0',
      titleText: '#333333',
      border: '#e0e0e0',
      shadow: 'rgba(0,0,0,0.15)',
      shadowOffset: 4,
      borderRadius: 8,
    },
    terminal: {
      background: '#ffffff',
      padding: 16,
    },
    font: {
      family: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Courier New', monospace",
      size: 14,
      lineHeight: 1.5,
    },
    scroll: {
      visible: false,
      color: '#cccccc',
      width: 8,
    },
    defaultColor: '#333333',
    defaultBg: '#ffffff',
  },

  minimal: {
    name: 'minimal',
    label: 'Minimal',
    window: {
      titleBar: 'transparent',
      titleText: '#888888',
      border: 'transparent',
      shadow: 'rgba(0,0,0,0.3)',
      shadowOffset: 3,
      borderRadius: 4,
    },
    terminal: {
      background: '#0d0d0d',
      padding: 20,
    },
    font: {
      family: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Courier New', monospace",
      size: 13,
      lineHeight: 1.5,
    },
    scroll: {
      visible: false,
      color: '#333333',
      width: 6,
    },
    defaultColor: '#cccccc',
    defaultBg: '#0d0d0d',
  },

  'retro-green': {
    name: 'retro-green',
    label: 'Retro Green (CRT)',
    window: {
      titleBar: '#0a0a0a',
      titleText: '#33ff33',
      border: '#1a3a1a',
      shadow: 'rgba(0,0,0,0.6)',
      shadowOffset: 4,
      borderRadius: 6,
    },
    terminal: {
      background: '#001100',
      padding: 16,
    },
    font: {
      family: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Courier New', monospace",
      size: 14,
      lineHeight: 1.5,
    },
    scroll: {
      visible: false,
      color: '#003300',
      width: 8,
    },
    defaultColor: '#33ff33',
    defaultBg: '#001100',
  },

  nord: {
    name: 'nord',
    label: 'Nord',
    window: {
      titleBar: '#3b4252',
      titleText: '#d8dee9',
      border: '#2e3440',
      shadow: 'rgba(0,0,0,0.4)',
      shadowOffset: 4,
      borderRadius: 8,
    },
    terminal: {
      background: '#2e3440',
      padding: 16,
    },
    font: {
      family: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Courier New', monospace",
      size: 14,
      lineHeight: 1.5,
    },
    scroll: {
      visible: false,
      color: '#4c566a',
      width: 8,
    },
    defaultColor: '#d8dee9',
    defaultBg: '#2e3440',
  },
};

/**
 * Get a theme by name. Falls back to default.
 * @param {string} name
 * @returns {object}
 */
export function getTheme(name) {
  return themes[name] || themes.default;
}

/**
 * List all available theme names.
 * @returns {Array<{name: string, label: string}>}
 */
export function listThemes() {
  return Object.values(themes).map(t => ({ name: t.name, label: t.label }));
}
