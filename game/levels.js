/**
 * Level definitions & guaranteed-solvable procedural puzzle generator
 * for Glyph Quadrupole.
 */
window.GlyphLevels = (function () {
  const PRESETS = [
    { name: "Peaceful Courtyard", size: 2, lockedRatio: 0.25, scrambleMax: 2, seed: 101, windObstacles: false },
    { name: "Storm Ruin Court", size: 3, lockedRatio: 0.30, scrambleMax: 3, seed: 204, windObstacles: true },
    { name: "Harmonic Cross", size: 3, lockedRatio: 0.22, scrambleMax: 3, seed: 309 },
    { name: "Amber Lattice", size: 4, lockedRatio: 0.25, scrambleMax: 3, seed: 412 },
    { name: "Cyan Vortex", size: 4, lockedRatio: 0.18, scrambleMax: 4, seed: 527 },
    { name: "Split Chamber", size: 4, lockedRatio: 0.14, scrambleMax: 4, seed: 631 },
    { name: "Grand Alignment", size: 5, lockedRatio: 0.20, scrambleMax: 4, seed: 745 },
    { name: "Core Equilibrium", size: 5, lockedRatio: 0.14, scrambleMax: 4, seed: 888 }
  ];

  // Deterministic PRNG (Mulberry32)
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rotateArray(arr, steps) {
    const k = ((steps % 4) + 4) % 4;
    if (k === 0) return arr.slice();
    return [
      arr[(4 - k) % 4],
      arr[(5 - k) % 4],
      arr[(6 - k) % 4],
      arr[(7 - k) % 4]
    ];
  }

  function generate(levelIndex) {
    const isPreset = levelIndex < PRESETS.length;
    const cfg = isPreset
      ? PRESETS[levelIndex]
      : {
          name: `Endless Sector ${levelIndex - PRESETS.length + 1}`,
          size: Math.min(6, 4 + Math.floor((levelIndex - PRESETS.length) / 2)),
          lockedRatio: 0.14,
          scrambleMax: 4,
          seed: (levelIndex + 1) * 1337
        };

    const rand = mulberry32(cfg.seed);
    const size = cfg.size;

    // Step 1: Build a valid solved quadrupole grid where every touching edge pairs +1 with -1.
    // Poles order: [0: North, 1: East, 2: South, 3: West]
    const solved = [];
    for (let r = 0; r < size; r++) {
      const row = [];
      for (let c = 0; c < size; c++) {
        const north = r > 0 ? -solved[r - 1][c].poles[2] : (rand() < 0.5 ? 1 : -1);
        const west = c > 0 ? -row[c - 1].poles[1] : (rand() < 0.5 ? 1 : -1);
        const east = rand() < 0.5 ? 1 : -1;
        const south = rand() < 0.5 ? 1 : -1;
        row.push({ poles: [north, east, south, west] });
      }
      solved.push(row);
    }

    // Step 2: Select locked anchor tiles so the puzzle has clear visual anchors.
    const totalTiles = size * size;
    const targetLocked = Math.max(1, Math.round(totalTiles * cfg.lockedRatio));
    const lockedSet = new Set();
    // Always lock at least one corner or center anchor for readability.
    lockedSet.add(`0,0`);
    while (lockedSet.size < targetLocked) {
      const r = Math.floor(rand() * size);
      const c = Math.floor(rand() * size);
      lockedSet.add(`${r},${c}`);
    }

    // Step 3: Build playable tiles with random scrambled rotations (guaranteeing at least 1 move needed).
    const tiles = [];
    let par = 0;
    for (let r = 0; r < size; r++) {
      const row = [];
      for (let c = 0; c < size; c++) {
        const locked = lockedSet.has(`${r},${c}`);
        let scramble = 0;
        if (!locked) {
          scramble = Math.floor(rand() * cfg.scrambleMax);
          // Avoid leaving every unlocked tile aligned
          if (scramble === 0 && rand() < 0.55) {
            scramble = 1 + Math.floor(rand() * (cfg.scrambleMax - 1));
          }
          // Minimum turns to return from scramble back to 0 (CW or CCW)
          par += Math.min(scramble, (4 - scramble) % 4);
        }
        const initialPoles = rotateArray(solved[r][c].poles, scramble);
        row.push({
          row: r,
          col: c,
          poles: initialPoles,
          solvedPoles: solved[r][c].poles.slice(),
          locked,
          turnsFromSolved: scramble,
          // Animation state (in radians)
          displayAngle: 0,
          targetAngle: 0,
          pulse: 0
        });
      }
      tiles.push(row);
    }

    // Ensure puzzle isn't already solved on load
    if (par === 0) {
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const t = tiles[r][c];
          if (!t.locked) {
            t.poles = rotateArray(t.poles, 1);
            t.turnsFromSolved = 1;
            par = 1;
            break;
          }
        }
        if (par > 0) break;
      }
    }

    return {
      index: levelIndex,
      name: cfg.name,
      size,
      tiles,
      par: Math.max(1, par)
    };
  }

  return {
    getPresetCount() {
      return PRESETS.length;
    },
    generate
  };
})();
