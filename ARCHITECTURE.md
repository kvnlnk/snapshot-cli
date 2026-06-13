# Snapshot CLI — Architecture

## Overview
A Node.js CLI that generates styled terminal screenshots as SVG images from command output or text files. Pure SVG generation — no Puppeteer or headless browser required.

## Tech Stack
- **Runtime:** Node.js ≥ 18
- **CLI framework:** Commander.js
- **ANSI parsing:** custom parser + `ansi-styles` / `strip-ansi` (lightweight)
- **SVG generation:** Pure string-based SVG template rendering
- **Optional PNG:** `sharp` (optional peer dependency)
- **Package manager:** npm

## Data Flow
```
User Input
  ├── --cmd "ls -la"     → child_process.exec → stdout (raw + ANSI)
  ├── --file output.txt  → fs.readFile → raw text
  └── stdin pipe         → readline → raw text
          │
          ▼
    ANSI Parser
      ├── Strip ANSI → plain text for width calc
      └── Tokenize ANSI → array of {text, fg, bg, bold, italic, ...}
          │
          ▼
    Theme Engine
      ├── window chrome (title bar, border, shadow)
      ├── background color
      ├── font (Fira Code / JetBrains Mono)
      └── color palette mapping
          │
          ▼
    SVG Renderer
      ├── <svg> with dimensions = cols × font_width + padding
      ├── <rect> for background
      ├── <rect> + <circle> for window chrome
      ├── <text> elements with ANSI colors → inline <tspan> or styled <text>
      └── Output → file.svg or stdout
```

## Project Structure
```
snapshot-cli/
├── bin/
│   └── snapshot.js          # CLI entry point
├── src/
│   ├── index.js             # Main orchestrator
│   ├── cli.js               # Commander setup
│   ├── ansi-parser.js       # ANSI escape code tokenizer
│   ├── renderer.js          # SVG generation
│   ├── themes.js            # Theme definitions
│   ├── utils.js             # Helpers (width detection, etc.)
│   └── runner.js            # Command execution
├── themes/
│   └── (loaded from src/themes.js)
├── test/
│   └── (basic tests)
├── ARCHITECTURE.md
├── SETUP.md
├── TODO.md
├── package.json
└── README.md
```

## Key Design Decisions
1. **No Puppeteer** — Keeps installs fast (< 5 MB), no Chromium dependency
2. **Pure SVG** — Scalable, styleable, copy-pasteable into docs
3. **ANSI 16/256/truecolor** — Support standard terminal color codes
4. **Themes** — CSS-like overrides for colors, chrome style, font
5. **Width auto-detection** — Uses `process.stdout.columns` or fallback 80
