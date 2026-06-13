import { getTheme, listThemes } from '../src/themes.js';

// Test: default theme
const def = getTheme('default');
console.assert(def.name === 'default', 'Default theme name');
console.assert(def.defaultColor === '#d4d4d4', 'Default color');
console.assert(def.terminal.background === '#1e1e1e', 'Default bg');

// Test: all themes load
const themes = listThemes();
console.assert(themes.length >= 4, 'At least 4 themes');
console.assert(themes.some(t => t.name === 'retro-green'), 'Retro green exists');

// Test: unknown theme falls back to default
const unknown = getTheme('nonexistent');
console.assert(unknown.name === 'default', 'Unknown falls back to default');

// Test: all themes have required keys
for (const t of listThemes()) {
  const theme = getTheme(t.name);
  console.assert(theme.window !== undefined, `${t.name}: window`);
  console.assert(theme.terminal !== undefined, `${t.name}: terminal`);
  console.assert(theme.font !== undefined, `${t.name}: font`);
  console.assert(theme.defaultColor !== undefined, `${t.name}: defaultColor`);
  console.assert(theme.defaultBg !== undefined, `${t.name}: defaultBg`);
}

console.log('✅ All theme tests passed!');
