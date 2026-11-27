// WebAudio synthesizer for The Great Gobble Escape.
// Generates comic retro sound effects procedurally without any external audio asset dependencies.

export function createAudio() {
  let ctx = null;

  function initContext() {
    if (!ctx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        ctx = new AudioCtor();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function playTone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.15) {
    initContext();
    if (!ctx || ctx.state !== 'running') return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(10, freqEnd), now + duration);
      }

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Audio error suppressed
    }
  }

  return {
    init: initContext,

    gobble() {
      initContext();
      if (!ctx || ctx.state !== 'running') return;
      try {
        const now = ctx.currentTime;
        const freqs = [360, 480, 390, 460, 340];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + i * 0.045;
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, start);
          gain.gain.setValueAtTime(0.12, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.04);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.045);
        });
      } catch {}
    },

    jump() {
      playTone(240, 580, 0.14, 'square', 0.12);
    },

    duck() {
      playTone(420, 180, 0.12, 'triangle', 0.15);
    },

    corn() {
      playTone(880, 1320, 0.15, 'sine', 0.18);
    },

    knife() {
      playTone(950, 220, 0.18, 'sawtooth', 0.14);
    },

    stumble() {
      playTone(150, 40, 0.25, 'triangle', 0.25);
    },

    hide() {
      playTone(300, 200, 0.18, 'sine', 0.1);
    },

    spotted() {
      playTone(450, 750, 0.2, 'sawtooth', 0.2);
    },

    oven() {
      playTone(110, 55, 0.4, 'sawtooth', 0.2);
    },

    caught() {
      initContext();
      if (!ctx || ctx.state !== 'running') return;
      try {
        const now = ctx.currentTime;
        [440, 415, 392, 330].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.12;
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.18);
        });
      } catch {}
    },

    escape() {
      initContext();
      if (!ctx || ctx.state !== 'running') return;
      try {
        const now = ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.1;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(0.2, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.4);
        });
      } catch {}
    },
  };
}
