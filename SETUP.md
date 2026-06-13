# Setup

## Prerequisites
- Node.js ≥ 18
- npm

## Local Development
```bash
git init
git remote add origin https://github.com/kvnlnk/snapshot-cli.git
npm install
npm link  # or use `node bin/snapshot.js` directly
```

## Usage
```bash
# Run a command and capture output
snapshot --cmd "ls -la" -o output.svg

# Render an existing file
snapshot --file output.txt -o terminal.svg

# Pipe input
echo "Hello World" | snapshot -o hello.svg

# Choose a theme
snapshot --cmd "node --version" --theme retro -o version.svg

# List themes
snapshot --list-themes

# Output to stdout (SVG to terminal)
snapshot --cmd "echo hi" --stdout
```

## Configuration
`.snapshotrc` or `snapshot.config.js` (future)

## Git
```bash
git config user.name 'kvnlnk'
git config user.email 'kvnlnk@users.noreply.github.com'
```
