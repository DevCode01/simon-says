// Simon Says — memory game
// Synthesized sounds via Web Audio API — no external files needed

'use strict';

class SimonGame {
  constructor() {
    this.pads = document.querySelectorAll('.pad');
    this.startBtn = document.getElementById('startBtn');
    this.strictBtn = document.getElementById('strictBtn');
    this.roundDisplay = document.getElementById('roundDisplay');
    this.highScoreDisplay = document.getElementById('highScoreDisplay');
    this.scoreDisplay = document.getElementById('scoreDisplay');
    this.statusMsg = document.getElementById('statusMessage');

    this.sequence = [];
    this.playerIndex = 0;
    this.round = 0;
    this.highScore = parseInt(localStorage.getItem('simonHighScore')) || 0;
    this.isStrict = false;
    this.isPlaying = false;
    this.isShowingSequence = false;
    this.inputLocked = false;

    this.audioCtx = null;

    // Pad frequency mapping (pleasant notes)
    this.frequencies = [262, 330, 392, 523]; // C4, E4, G4, C5

    this.highScoreDisplay.textContent = this.highScore;
    this.bindEvents();
  }

  // ---- Audio ----
  getAudioContext() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return this.audioCtx;
  }

  playTone(index) {
    try {
      const ctx = this.getAudioContext();
      const freq = this.frequencies[index];

      // Main oscillator
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.08);

      // Gain envelope
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

      // Harmonic richness
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, ctx.currentTime);
      const gain2 = ctx.createGain();
      gain2.gain.setValueAtTime(0.15, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
      osc2.start(ctx.currentTime);
      osc2.stop(ctx.currentTime + 0.3);
    } catch (e) {
      // Audio not available — game still works visually
    }
  }

  playErrorSound() {
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.3);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) { /* silent */ }
  }

  playWinSound() {
    try {
      const ctx = this.getAudioContext();
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.4, ctx.currentTime + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.12 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.12);
        osc.stop(ctx.currentTime + i * 0.12 + 0.4);
      });
    } catch (e) { /* silent */ }
  }

  // ---- Visual feedback ----
  activatePad(index) {
    const pad = this.pads[index];
    pad.classList.add('active');
  }

  deactivatePad(index) {
    const pad = this.pads[index];
    pad.classList.remove('active');
  }

  flashPad(index, duration = 300) {
    this.activatePad(index);
    this.playTone(index);
    setTimeout(() => this.deactivatePad(index), duration);
  }

  flashAll(duration = 200) {
    this.pads.forEach((_, i) => {
      setTimeout(() => this.activatePad(i), i * 80);
      setTimeout(() => this.deactivatePad(i), i * 80 + duration);
    });
  }

  // ---- Sequence display ----
  showSequence() {
    this.isShowingSequence = true;
    this.inputLocked = true;
    this.setStatus('Watch the pattern...', 'info');
    let i = 0;
    const speed = Math.max(250, 500 - this.round * 10);

    const showNext = () => {
      if (i >= this.sequence.length) {
        this.isShowingSequence = false;
        this.inputLocked = false;
        this.playerIndex = 0;
        this.setStatus('Your turn!', 'info');
        return;
      }
      this.flashPad(this.sequence[i], Math.min(speed, 400));
      i++;
      setTimeout(showNext, speed + 100);
    };

    setTimeout(showNext, 400);
  }

  // ---- Game logic ----
  startGame() {
    if (this.isPlaying) return;
    this.sequence = [];
    this.round = 0;
    this.isPlaying = true;
    this.inputLocked = true;
    this.startBtn.textContent = '⏳ Playing...';
    this.scoreDisplay.textContent = '0';
    this.pads.forEach(p => p.classList.remove('disabled'));

    this.nextRound();
  }

  nextRound() {
    if (this.round > 0) {
      this.flashAll(150);
    }
    this.round++;
    this.roundDisplay.textContent = this.round;
    this.scoreDisplay.textContent = this.round - 1;
    this.playerIndex = 0;

    // Add a random step to the sequence
    this.sequence.push(Math.floor(Math.random() * 4));

    if (this.round > 1) {
      this.setStatus(`Round ${this.round}`, 'info');
    }

    setTimeout(() => this.showSequence(), 300);
  }

  handlePadClick(index) {
    if (this.inputLocked || !this.isPlaying || this.isShowingSequence) return;

    this.flashPad(index);

    if (this.sequence[this.playerIndex] === index) {
      this.playerIndex++;
      if (this.playerIndex === this.sequence.length) {
        // Completed the round!
        if (this.round === 20) {
          this.winGame();
        } else {
          this.nextRound();
        }
      }
    } else {
      this.handleMistake();
    }
  }

  handleMistake() {
    this.inputLocked = true;
    this.playErrorSound();
    this.setStatus('Wrong!', 'error');

    if (this.isStrict) {
      // Strict mode: restart from scratch
      setTimeout(() => {
        this.sequence = [];
        this.round = 0;
        this.roundDisplay.textContent = '0';
        this.scoreDisplay.textContent = '0';
        this.setStatus('Strict mode — starting over', 'error');
        setTimeout(() => this.nextRound(), 1000);
      }, 800);
    } else {
      // Show the sequence again
      setTimeout(() => {
        this.playerIndex = 0;
        this.showSequence();
      }, 1000);
    }
  }

  winGame() {
    this.isPlaying = false;
    this.inputLocked = true;
    this.playWinSound();
    this.scoreDisplay.textContent = '🏆';
    this.setStatus('You win! Perfect memory!', 'success');
    this.startBtn.textContent = '▶ Play Again';
    this.pads.forEach(p => p.classList.add('disabled'));

    if (this.round > this.highScore) {
      this.highScore = this.round;
      this.highScoreDisplay.textContent = this.highScore;
      localStorage.setItem('simonHighScore', this.highScore);
    }
  }

  endGame() {
    this.isPlaying = false;
    this.inputLocked = true;
    this.startBtn.textContent = '▶ Start';
    this.pads.forEach(p => p.classList.add('disabled'));
    this.setStatus('Game over', 'error');
  }

  setStatus(msg, type = '') {
    this.statusMsg.textContent = msg;
    this.statusMsg.className = 'status-msg';
    if (type) this.statusMsg.classList.add(type);
  }

  // ---- Events ----
  bindEvents() {
    // Pad clicks
    this.pads.forEach((pad, index) => {
      pad.addEventListener('click', () => this.handlePadClick(index));
    });

    // Start button
    this.startBtn.addEventListener('click', () => {
      if (!this.isPlaying) {
        this.startGame();
      }
    });

    // Strict mode toggle
    this.strictBtn.addEventListener('click', () => {
      this.isStrict = !this.isStrict;
      this.strictBtn.classList.toggle('active');
      this.strictBtn.textContent = this.isStrict
        ? '✓ Strict Mode'
        : 'Strict Mode';
    });

    // Keyboard support: 1,2,3,4 or Q,W,E,R or A,S,D,F
    document.addEventListener('keydown', (e) => {
      const keyMap = {
        '1': 0, 'q': 0, 'Q': 0,
        '2': 1, 'w': 1, 'W': 1,
        '3': 2, 'e': 2, 'E': 2,
        '4': 3, 'r': 3, 'R': 3,
      };
      if (e.key in keyMap && !e.repeat) {
        e.preventDefault();
        this.handlePadClick(keyMap[e.key]);
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!this.isPlaying) this.startGame();
      }
    });
  }
}

// ---- Initialize ----
document.addEventListener('DOMContentLoaded', () => {
  new SimonGame();
});
