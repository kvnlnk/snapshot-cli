# TODO — Snapshot CLI

## Planning ✓
- [x] Create ARCHITECTURE.md
- [x] Create SETUP.md
- [x] Create TODO.md

## Phase 1: Project Scaffold
- [ ] Init package.json (name, bin, dependencies)
- [ ] Create .gitignore (node_modules, .env, *.svg output)
- [ ] Create .env.example
- [ ] Git init + initial commit

## Phase 2: Core ANSI Parsing
- [ ] Build ansi-parser.js — tokenize ANSI codes into styled segments
- [ ] Test with basic ANSI (bold, red text, reset)

## Phase 3: Theme Engine
- [ ] Define themes.js — default, light, minimal, retro-green
- [ ] Each theme: bg, fg, chrome, shadow, font

## Phase 4: SVG Renderer
- [ ] Build renderer.js — generate SVG with terminal window chrome
- [ ] Support colored text segments via <tspan>
- [ ] Support themes
- [ ] Handle line wrapping and scrolling

## Phase 5: CLI + Integration
- [ ] Build cli.js — Commander setup with all flags
- [ ] Build runner.js — exec command and capture output
- [ ] Build index.js — orchestrator wiring
- [ ] Build bin/snapshot.js — shebang entry point

## Phase 6: Polish
- [ ] Test with real commands
- [ ] Verify SVG output renders correctly
- [ ] Git commit all + push to GitHub
