/**
 * Procedural Web Audio API synthesizer for Glyph Quadrupole.
 * Provides atmospheric desert background music, ambient wind, and SFX
 * with separate Music and Sound (SFX) controls. No external files required.
 */
window.GlyphAudio = (function () {
  let ctx = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let musicTimer = null;
  let musicGain = null;
  let windGain = null;
  let windSource = null;
  let windFilter = null;
  let currentLevelIndex = 0;

  // D Phrygian dominant / Hijaz desert scale frequencies
  const DESERT_SCALE_L1 = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 277.18, 293.66];
  const DESERT_SCALE_L2 = [130.81, 138.59, 164.81, 174.61, 196.0, 207.65, 246.94, 261.63];
  let noteStep = 0;

  function ensureContext() {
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

  function playTone(freq, duration, type = "sine", volume = 0.08, delay = 0, targetGain = null) {
    if (!targetGain && !sfxEnabled) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(targetGain || audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  function playNoiseBurst(duration, cutoffFreq, q, volume) {
    if (!sfxEnabled) return;
    const audio = ensureContext();
    if (!audio) return;

    const sampleCount = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, sampleCount, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = audio.createBufferSource();
    src.buffer = buffer;

    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(cutoffFreq, audio.currentTime);
    filter.Q.setValueAtTime(q, audio.currentTime);

    const gain = audio.createGain();
    const now = audio.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + duration * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  function startAmbientWind() {
    const audio = ensureContext();
    if (!audio || windSource) return;

    const bufferSize = audio.sampleRate * 2;
    const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink/brownish noise for natural desert wind
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    windSource = audio.createBufferSource();
    windSource.buffer = buffer;
    windSource.loop = true;

    windFilter = audio.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = currentLevelIndex >= 1 ? 520 : 340;
    windFilter.Q.value = 0.9;

    windGain = audio.createGain();
    windGain.gain.value = musicEnabled ? (currentLevelIndex >= 1 ? 0.045 : 0.018) : 0.0001;

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(audio.destination);
    windSource.start();
  }

  function updateWindLevel() {
    if (!ctx || !windGain || !windFilter) return;
    const now = ctx.currentTime;
    const isStorm = currentLevelIndex >= 1;
    windFilter.frequency.exponentialRampToValueAtTime(isStorm ? 560 : 340, now + 0.8);
    windGain.gain.setTargetAtTime(musicEnabled ? (isStorm ? 0.048 : 0.018) : 0.0001, now, 0.4);
  }

  function startMusicLoop() {
    const audio = ensureContext();
    if (!audio || musicTimer) return;

    if (!musicGain) {
      musicGain = audio.createGain();
      musicGain.gain.value = musicEnabled ? 0.65 : 0.0001;
      musicGain.connect(audio.destination);
    }

    startAmbientWind();

    // Schedule atmospheric desert melody & warm bass drone
    const stepMs = 950;
    musicTimer = setInterval(() => {
      if (!musicEnabled || !ctx || ctx.state !== "running") return;
      const scale = currentLevelIndex >= 1 ? DESERT_SCALE_L2 : DESERT_SCALE_L1;
      const pattern = [0, 2, 4, 3, 5, 4, 2, 1];
      const idx = pattern[noteStep % pattern.length];
      const freq = scale[idx] * (noteStep % 16 >= 8 ? 2 : 1);

      // Gentle plucked desert harp note
      playTone(freq, 1.35, "triangle", 0.042, 0, musicGain);
      // Soft echoing fifth
      if (noteStep % 2 === 0) {
        playTone(freq * 1.5, 1.1, "sine", 0.018, 0.28, musicGain);
      }
      // Deep sandstone drone every 4 steps
      if (noteStep % 4 === 0) {
        playTone(scale[0] * 0.5, 3.6, "sine", 0.055, 0, musicGain);
      }
      noteStep++;
    }, stepMs);
  }

  return {
    isEnabled() {
      return sfxEnabled;
    },

    isMusicEnabled() {
      return musicEnabled;
    },

    setLevel(levelIndex) {
      currentLevelIndex = Math.max(0, levelIndex);
      updateWindLevel();
    },

    toggle() {
      sfxEnabled = !sfxEnabled;
      if (sfxEnabled) playTone(523.25, 0.14, "triangle", 0.06);
      return sfxEnabled;
    },

    toggleMusic() {
      musicEnabled = !musicEnabled;
      const audio = ensureContext();
      if (audio && musicGain) {
        musicGain.gain.setTargetAtTime(musicEnabled ? 0.65 : 0.0001, audio.currentTime, 0.15);
      }
      updateWindLevel();
      if (musicEnabled) startMusicLoop();
      return musicEnabled;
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

    obeliskActivate() {
      playTone(293.66, 0.32, "triangle", 0.06);
      playTone(440.0, 0.42, "sine", 0.05, 0.05);
      playTone(587.33, 0.52, "sine", 0.04, 0.11);
    },

    fieldChange(polarity = 1) {
      if (polarity > 0) {
        playTone(392.0, 0.14, "triangle", 0.05);
        playTone(587.33, 0.18, "sine", 0.04, 0.04);
      } else {
        playTone(523.25, 0.14, "triangle", 0.05);
        playTone(349.23, 0.2, "sine", 0.04, 0.04);
      }
    },

    ionPulse() {
      playTone(1046.5, 0.09, "sine", 0.018);
    },

    floorCrack() {
      playNoiseBurst(0.18, 680, 1.4, 0.075);
      playTone(95, 0.16, "sawtooth", 0.035);
    },

    windGust(intensity = 1) {
      playNoiseBurst(0.45, 480 + intensity * 220, 1.2, 0.045 * intensity);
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
      if (musicEnabled) startMusicLoop();
    }
  };
})();
