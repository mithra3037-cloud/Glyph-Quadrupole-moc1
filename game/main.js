/**
 * Entry point & controller for Glyph Quadrupole.
 * Connects game engine, canvas renderer, particle system, audio, and HUD controls.
 */
(function () {
  const canvas = document.getElementById("game-canvas");
  const levelLabel = document.getElementById("level-label");
  const timerValue = document.getElementById("timer-value");
  const livesValue = document.getElementById("lives-value");
  const bondsValue = document.getElementById("bonds-value");
  const ionBar = document.getElementById("ion-bar");
  const movesValue = document.getElementById("moves-value");

  const obSol = document.getElementById("ob-sol");
  const obAeth = document.getElementById("ob-aeth");
  const obTerr = document.getElementById("ob-terr");
  const obPyre = document.getElementById("ob-pyre");

  const startOverlay = document.getElementById("start-overlay");
  const introOverlay = document.getElementById("intro-overlay");
  const instructionsOverlay = document.getElementById("instructions-overlay");
  const pauseOverlay = document.getElementById("pause-overlay");
  const pauseLevelInfo = document.getElementById("pause-level-info");
  const btnBeginLevel = document.getElementById("btn-begin-level");
  const winOverlay = document.getElementById("win-overlay");
  const gameoverOverlay = document.getElementById("gameover-overlay");
  const gameoverReason = document.getElementById("gameover-reason");
  const btnRetryGameover = document.getElementById("btn-retry-gameover");
  const btnGameoverMenu = document.getElementById("btn-gameover-menu");
  const btnWinMenu = document.getElementById("btn-win-menu");
  const btnPause = document.getElementById("btn-pause");
  const btnResume = document.getElementById("btn-resume");
  const btnPauseRestart = document.getElementById("btn-pause-restart");
  const btnPauseMenu = document.getElementById("btn-pause-menu");
  const winStars = document.getElementById("win-stars");
  const winTitle = document.getElementById("win-title");
  const winSummary = document.getElementById("win-summary");

  const btnStart = document.getElementById("btn-start");
  const btnInstructions = document.getElementById("btn-instructions");
  const btnCloseInstructions = document.getElementById("btn-close-instructions");
  const btnExit = document.getElementById("btn-exit");
  const btnUndo = document.getElementById("btn-undo");
  const btnHint = document.getElementById("btn-hint");
  const btnReset = document.getElementById("btn-reset");
  const btnMusic = document.getElementById("btn-music");
  const btnSound = document.getElementById("btn-sound");
  const btnReplay = document.getElementById("btn-replay");
  const btnNext = document.getElementById("btn-next");

  const engine = window.GlyphEngine.createEngine();
  const particles = window.GlyphParticles.createSystem();
  const renderer = window.GlyphRenderer.createRenderer(canvas, particles);

  let hovered = null;
  let started = false;
  let isPaused = false;
  let levelMaxTime = 180;
  let timeRemaining = 180;
  let lives = 3;
  let isGameOver = false;
  let selectedObelisk = 0;
  const obeliskControls = [
    { name: "SOL", active: false, polarity: 1, selected: true, pulse: 0, color: "#ffb84d" },
    { name: "AETH", active: false, polarity: -1, selected: false, pulse: 0, color: "#38e8ff" },
    { name: "TERR", active: false, polarity: -1, selected: false, pulse: 0, color: "#4ef2a8" },
    { name: "PYRE", active: false, polarity: 1, selected: false, pulse: 0, color: "#ff7d47" }
  ];
  let lastTime = performance.now();
  // Unstable sandstone floor tiles: map "r,c" -> { timer, maxTimer: 2.0, crumbled }
  const unstableTiles = new Map();

  function markTileUnstable(row, col) {
    const key = `${row},${col}`;
    if (unstableTiles.has(key)) return;
    unstableTiles.set(key, { row, col, timer: 2.0, maxTimer: 2.0, crumbled: false });
  }

  function selectObelisk(index) {
    selectedObelisk = index;
    obeliskControls.forEach((o, i) => { o.selected = i === index; });
  }

  function toggleObelisk(index) {
    const ob = obeliskControls[index];
    if (!ob) return;
    selectObelisk(index);
    if (!ob.active) {
      ob.active = true;
      window.GlyphAudio.unlock();
      window.GlyphAudio.obeliskActivate();
    } else {
      ob.polarity = -ob.polarity;
      window.GlyphAudio.unlock();
      window.GlyphAudio.fieldChange(ob.polarity);
    }
    ob.pulse = 1;

    const box = window.GlyphEnvironment._obeliskHitBoxes[index];
    if (box) {
      particles.burst(box.cx, box.cy, ob.polarity > 0 ? "#ffb84d" : "#38e8ff", 14, 110);
    }
    updateHUD();
  }

  function formatTime(sec) {
    const total = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(total / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function updateHUD() {
    const s = engine.getState();
    const pct = s.totalEdges > 0 ? Math.round((s.bondCount / s.totalEdges) * 100) : 0;

    levelLabel.textContent = `Level ${s.levelIndex + 1} · ${s.level.name}`;
    timerValue.textContent = formatTime(timeRemaining);
    livesValue.textContent = "♦ ".repeat(lives).trim() || "—";
    bondsValue.textContent = `${pct}%`;
    ionBar.style.width = `${pct}%`;
    movesValue.textContent = `${s.moves}`;

    obSol.className = `ob-dot sol${obeliskControls[0].active || pct >= 25 ? " active" : ""}`;
    obAeth.className = `ob-dot aeth${obeliskControls[1].active || pct >= 50 ? " active" : ""}`;
    obTerr.className = `ob-dot terr${obeliskControls[2].active || pct >= 75 ? " active" : ""}`;
    obPyre.className = `ob-dot pyre${obeliskControls[3].active || pct >= 100 ? " active" : ""}`;

    btnUndo.disabled = !s.canUndo || s.won;
    btnUndo.style.opacity = btnUndo.disabled ? "0.45" : "1";
  }

  function showWinOverlay() {
    const s = engine.getState();
    const stars = engine.getStars();
    const timeUsed = formatTime(levelMaxTime - timeRemaining);
    winStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    winTitle.textContent = s.levelIndex === 0
      ? "Level 1 Complete!"
      : (s.levelIndex === 1
          ? "Storm Ruin Mastered!"
          : (s.levelIndex + 1 < window.GlyphLevels.getPresetCount() ? "Equilibrium Reached" : "Chamber Harmonized"));
    winSummary.textContent =
      `The ion arrived at the destination! Time: ${timeUsed} · Lives Left: ${lives} · Moves: ${s.moves} (Par: ${s.level.par}).`;
    btnNext.textContent = s.levelIndex === 0 ? "Continue" : "Next Level";
    winOverlay.classList.add("visible");
  }

  function triggerGameOver(reason) {
    if (isGameOver) return;
    isGameOver = true;
    gameoverReason.textContent = reason;
    gameoverOverlay.classList.add("visible");
    window.GlyphAudio.locked();
  }

  function hideAllOverlays() {
    startOverlay.classList.remove("visible");
    introOverlay.classList.remove("visible");
    instructionsOverlay.classList.remove("visible");
    pauseOverlay.classList.remove("visible");
    winOverlay.classList.remove("visible");
    gameoverOverlay.classList.remove("visible");
  }

  function resetObelisks() {
    const defaultPolarities = [1, -1, -1, 1];
    obeliskControls.forEach((o, i) => {
      o.active = false;
      o.polarity = defaultPolarities[i];
      o.selected = i === 0;
      o.pulse = 0;
    });
    selectedObelisk = 0;
  }

  function goToMainMenu() {
    started = false;
    isPaused = false;
    loadLevel(0);
    hideAllOverlays();
    startOverlay.classList.add("visible");
  }

  function togglePause() {
    if (!started || isGameOver || engine.getState().won) return;
    isPaused = !isPaused;
    if (isPaused) {
      const s = engine.getState();
      pauseLevelInfo.textContent = `Level ${s.levelIndex + 1} · ${s.level.name}`;
      pauseOverlay.classList.add("visible");
    } else {
      pauseOverlay.classList.remove("visible");
    }
  }

  function loadLevel(index) {
    winOverlay.classList.remove("visible");
    gameoverOverlay.classList.remove("visible");
    pauseOverlay.classList.remove("visible");
    isGameOver = false;
    isPaused = false;
    if (index === 1) {
      levelMaxTime = 120;
      lives = 2;
    } else {
      levelMaxTime = 180;
      lives = 3;
    }
    timeRemaining = levelMaxTime;
    resetObelisks();
    unstableTiles.clear();
    engine.loadLevel(index);
    if (window.GlyphAudio && window.GlyphAudio.setLevel) {
      window.GlyphAudio.setLevel(index);
    }
    // Level 2 introduces an immediate pre-cracked unstable floor section
    if (index === 1) {
      markTileUnstable(0, 1);
      window.GlyphAudio.windGust(1.0);
    }
    updateHUD();
  }

  function celebrateWin() {
    const s = engine.getState();
    // Awaken and pulse all four obelisks simultaneously
    for (let i = 0; i < obeliskControls.length; i++) {
      obeliskControls[i].active = true;
      obeliskControls[i].pulse = 1.4;
      const box = window.GlyphEnvironment && window.GlyphEnvironment._obeliskHitBoxes[i];
      if (box) {
        particles.burst(box.cx, box.cy, obeliskControls[i].color, 18, 165);
      }
    }
    for (let r = 0; r < s.level.size; r++) {
      for (let c = 0; c < s.level.size; c++) {
        const pt = renderer.getTileCenter(r, c);
        const color = (r + c) % 2 === 0 ? "#38e8ff" : "#ffb84d";
        particles.burst(pt.x, pt.y, color, 8, 150);
      }
    }
    updateHUD();
    window.GlyphAudio.win();
    setTimeout(showWinOverlay, 520);
  }

  function handleRotate(row, col, dir) {
    if (!started) return;
    window.GlyphAudio.unlock();
    const res = engine.rotateTile(row, col, dir);
    if (res.locked) {
      window.GlyphAudio.locked();
      return;
    }
    if (!res.changed) return;

    const pt = renderer.getTileCenter(row, col);
    particles.burst(
      pt.x,
      pt.y,
      res.bondedMore ? "#38e8ff" : (res.clashedMore ? "#ff4d79" : "#ffb84d"),
      10,
      95
    );

    if (res.won) {
      celebrateWin();
    } else if (res.bondedMore) {
      window.GlyphAudio.bond();
    } else if (res.clashedMore) {
      window.GlyphAudio.clash();
    } else {
      window.GlyphAudio.rotate();
    }

    updateHUD();
  }

  // Pointer Events
  canvas.addEventListener("pointermove", (e) => {
    hovered = renderer.hitTest(e.clientX, e.clientY);
  });

  canvas.addEventListener("pointerleave", () => {
    hovered = null;
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button === 2) return; // handled by contextmenu
    if (started && window.GlyphEnvironment) {
      const rect = canvas.getBoundingClientRect();
      const obHit = window.GlyphEnvironment.hitTestObelisk(e.clientX - rect.left, e.clientY - rect.top);
      if (obHit) {
        toggleObelisk(obHit.id);
        return;
      }
    }
    const hit = renderer.hitTest(e.clientX, e.clientY);
    if (hit) {
      markTileUnstable(hit.row, hit.col);
      handleRotate(hit.row, hit.col, 1);
    }
  });

  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const hit = renderer.hitTest(e.clientX, e.clientY);
    if (hit) {
      handleRotate(hit.row, hit.col, -1);
    }
  });

  // UI Buttons
  btnStart.addEventListener("click", () => {
    window.GlyphAudio.unlock();
    window.GlyphAudio.bond();
    startOverlay.classList.remove("visible");
    instructionsOverlay.classList.remove("visible");
    introOverlay.classList.add("visible");
  });

  btnBeginLevel.addEventListener("click", () => {
    started = true;
    window.GlyphAudio.unlock();
    window.GlyphAudio.bond();
    introOverlay.classList.remove("visible");
  });

  btnInstructions.addEventListener("click", () => {
    window.GlyphAudio.unlock();
    startOverlay.classList.remove("visible");
    instructionsOverlay.classList.add("visible");
  });

  btnCloseInstructions.addEventListener("click", () => {
    instructionsOverlay.classList.remove("visible");
    startOverlay.classList.add("visible");
  });

  btnExit.addEventListener("click", () => {
    started = false;
    loadLevel(0);
    window.close();
    startOverlay.classList.add("visible");
  });

  btnUndo.addEventListener("click", () => {
    if (engine.undo()) {
      window.GlyphAudio.undo();
      updateHUD();
    }
  });

  btnHint.addEventListener("click", () => {
    const h = engine.requestHint();
    if (h) {
      window.GlyphAudio.hint();
      const pt = renderer.getTileCenter(h.row, h.col);
      particles.burst(pt.x, pt.y, "#7cffc2", 14, 110);
    }
  });

  btnReset.addEventListener("click", () => {
    loadLevel(engine.getState().levelIndex);
    window.GlyphAudio.rotate();
  });

  btnMusic.addEventListener("click", () => {
    const on = window.GlyphAudio.toggleMusic();
    btnMusic.textContent = on ? "♫ Music" : "♪ Muted";
    btnMusic.classList.toggle("muted", !on);
  });

  btnSound.addEventListener("click", () => {
    const on = window.GlyphAudio.toggle();
    btnSound.textContent = on ? "🔊 SFX" : "🔇 Muted";
    btnSound.classList.toggle("muted", !on);
  });

  btnReplay.addEventListener("click", () => {
    loadLevel(engine.getState().levelIndex);
  });

  btnNext.addEventListener("click", () => {
    loadLevel(engine.getState().levelIndex + 1);
  });

  btnPause.addEventListener("click", () => {
    togglePause();
  });

  btnResume.addEventListener("click", () => {
    if (isPaused) togglePause();
  });

  btnPauseRestart.addEventListener("click", () => {
    loadLevel(engine.getState().levelIndex);
  });

  btnPauseMenu.addEventListener("click", () => {
    goToMainMenu();
  });

  btnWinMenu.addEventListener("click", () => {
    goToMainMenu();
  });

  btnGameoverMenu.addEventListener("click", () => {
    goToMainMenu();
  });

  btnRetryGameover.addEventListener("click", () => {
    loadLevel(engine.getState().levelIndex);
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (!started) {
      if (e.key === "Enter" || e.key === " ") {
        btnStart.click();
      }
      return;
    }
    const key = e.key.toLowerCase();
    if (key === "p" || e.key === "Escape") { e.preventDefault(); togglePause(); return; }
    if (isPaused || isGameOver) return;
    if (e.key === "ArrowUp") { e.preventDefault(); selectObelisk(0); }
    else if (e.key === "ArrowRight") { e.preventDefault(); selectObelisk(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); selectObelisk(2); }
    else if (e.key === "ArrowDown") { e.preventDefault(); selectObelisk(3); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleObelisk(selectedObelisk); }
    else if (key === "z") btnUndo.click();
    else if (key === "h") btnHint.click();
    else if (key === "r") btnReset.click();
    else if (key === "b") btnMusic.click();
    else if (key === "m") btnSound.click();
  });

  window.addEventListener("resize", () => {
    renderer.resize();
  });

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    engine.tickAnimations(dt);
    particles.update(dt);
    if (started && !engine.getState().won && !isGameOver && !isPaused) {
      timeRemaining = Math.max(0, timeRemaining - dt);
      timerValue.textContent = formatTime(timeRemaining);
      if (timeRemaining <= 0) {
        triggerGameOver("Time ran out before equilibrium was reached.");
      }
    }
    for (const ob of obeliskControls) {
      if (ob.pulse > 0) ob.pulse = Math.max(0, ob.pulse - dt * 3);
    }
    // Tick unstable sandstone floor tiles (crumble at exactly 2.0s)
    if (started && !engine.getState().won && !isGameOver && !isPaused) {
      for (const [key, ut] of unstableTiles.entries()) {
        if (ut.crumbled) continue;
        ut.timer -= dt;
        if (ut.timer <= 0) {
          ut.timer = 0;
          ut.crumbled = true;
          lives = Math.max(0, lives - 1);
          window.GlyphAudio.floorCrack();
          const pt = renderer.getTileCenter(ut.row, ut.col);
          particles.burst(pt.x, pt.y, "#ff5277", 18, 140);
          updateHUD();
          if (lives <= 0) {
            triggerGameOver("All 3 lives were lost to crumbling sandstone tiles.");
            break;
          }
        }
      }
    }
    const renderState = Object.assign({}, engine.getState(), { obeliskControls, unstableTiles });
    renderer.render(renderState, hovered, now / 1000);

    requestAnimationFrame(loop);
  }

  // Boot
  renderer.resize();
  loadLevel(0);
  requestAnimationFrame(loop);
})();
