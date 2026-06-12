# Simon Says 🎵

A classic memory game built with vanilla HTML, CSS, and JavaScript. Watch the pattern, repeat it — each round adds a new step. How far can you go?

## Features

- **4 colored pads** — green, red, yellow, blue with distinct tones
- **Synthesized audio** — Web Audio API generates all sounds dynamically (no files needed)
- **Progressive difficulty** — sequence speed increases with each round
- **Round celebration** — all pads flash when you complete a round
- **Strict mode** — any mistake resets the game from scratch
- **High score** — your best run persists in browser storage (localStorage)
- **Keyboard support** — play with keys (`1`, `2`, `3`, `4` or `Q`, `W`, `E`, `R`)
- **Responsive design** — works on desktop, tablet, and mobile
- **Zero dependencies** — no frameworks, no libraries, no external assets

## How to Play

1. Press **Start** to begin
2. Watch the computer play a sequence of lights and tones
3. Repeat the sequence by clicking the pads (or pressing keys)
4. Each correct round adds one more step
5. Make a mistake and the sequence replays (unless Strict mode is on)
6. Reach round 20 to win!

## Installation

No installation needed. Open `index.html` in any modern browser:

```bash
git clone https://github.com/DevCode01/simon-says.git
cd simon-says
open index.html
```

Or serve locally with a simple HTTP server:

```bash
python3 -m http.server 8080
# Then open http://localhost:8080
```

## Project Structure

```
simon-says/
├── index.html    # Main page layout
├── style.css     # All styling (dark theme, responsive)
├── app.js        # Game logic, audio, UI state
└── README.md     # This file
```

## Tech

- HTML5
- CSS3 (Flexbox, Grid, CSS custom properties, gradients)
- JavaScript (ES6+ classes, Web Audio API, localStorage)
