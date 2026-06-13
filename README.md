# Snapshot CLI 📸

Generate styled terminal screenshots as SVG for your README files and documentation.

```bash
npx snapshot-cli --cmd "ls -la" -o terminal.svg
```

No Puppeteer, no headless browser — pure SVG generation with ANSI parsing. Lightweight and fast.

## Features

- **🎨 Beautiful output** — Styled terminal window with chrome, title bar, traffic-light buttons
- **🌈 ANSI support** — Full 16-color, 256-color, and truecolor parsing
- **🎭 Multiple themes** — Default (dark), Light, Minimal, Retro Green, Nord
- **📥 Flexible input** — Run commands, read files, or pipe text
- **📐 Auto-detection** — Terminal width auto-detection with fallback
- **⚡ Lightweight** — No Puppeteer, no Chromium, no heavy dependencies
- **🔧 Programmatic use** — Import and use in your Node.js projects

## Installation

```bash
npm install -g snapshot-cli
```

Or use directly with npx:

```bash
npx snapshot-cli --cmd "node --version"
```

## Usage

### Run a command and capture output

```bash
snapshot --cmd "ls -la" -o terminal.svg
```

### Render an existing text file

```bash
snapshot --file output.txt -o terminal.svg
```

### Pipe input

```bash
echo "Hello World" | snapshot -o hello.svg
```

### Choose a theme

```bash
snapshot --cmd "node --version" --theme retro-green -o version.svg
```

### List available themes

```bash
snapshot --list-themes
```

### Output to stdout

```bash
snapshot --cmd "echo hi" --stdout
```

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `-c, --cmd <command>` | Run a shell command and capture output | — |
| `-f, --file <path>` | Read input from a text file | — |
| `-o, --output <path>` | Write SVG to file | stdout |
| `-t, --theme <name>` | Terminal theme | `default` |
| `-w, --width <chars>` | Terminal width (chars) | auto-detect |
| `--title <text>` | Window title bar text | auto |
| `--stdout` | Force output to stdout | false |
| `--list-themes` | List available themes | false |
| `--no-ansi` | Strip ANSI codes from input | false |

## Themes

- **default** — Dark theme (VS Code-inspired)
- **light** — Clean light theme
- **minimal** — Borderless minimal dark theme
- **retro-green** — Classic CRT terminal green
- **nord** — Nord color scheme

## Output Example

The generated SVG features:
- Drop shadow for depth
- macOS-style traffic light buttons
- Window title bar
- Dark/light terminal background
- ANSI-colored text using `<tspan>` elements
- Proper monospace font via Google Fonts (JetBrains Mono)

## API

```javascript
import { tokenize } from 'snapshot-cli/src/ansi-parser.js';
import { render } from 'snapshot-cli/src/renderer.js';

const segments = tokenize('\x1b[31mHello\x1b[0m World!');
const svg = render(segments, {
  theme: 'nord',
  title: 'my-command',
  width: 80,
});
```

## License

MIT
