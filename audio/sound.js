/**
 * Procedural Web Audio API synthesizer for Glyph Quadrupole.
 * No external audio files required.
 */
window.GlyphAudio = (function () {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = "sine", volume = 0.08, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled() {
      return enabled;
    },

    toggle() {
      enabled = !enabled;
      if (enabled) playTone(523.25, 0.14, "triangle", 0.06);
      return enabled;
    },

    rotate() {
      playTone(330, 0.08, "triangle", 0.06);
      playTone(495, 0.09, "sine", 0.035, 0.025);
    },

    locked() {
      playTone(130, 0.11, "sawtooth", 0.04);
    },

    bond() {
      playTone(587.33, 0.16, "sine", 0.045);
      playTone(880, 0.22, "sine", 0.025, 0.03);
    },

    clash() {
      playTone(185, 0.12, "square", 0.022);
    },

    hint() {
      playTone(659.25, 0.18, "sine", 0.05);
      playTone(987.77, 0.26, "triangle", 0.035, 0.07);
    },

    undo() {
      playTone(392, 0.09, "triangle", 0.05);
      playTone(293.66, 0.11, "sine", 0.04, 0.03);
    },

    win() {
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
      chord.forEach((freq, i) => {
        playTone(freq, 0.75, i % 2 === 0 ? "triangle" : "sine", 0.055, i * 0.08);
      });
    },

    unlock() {
      ensureContext();
    }
  };
})();
