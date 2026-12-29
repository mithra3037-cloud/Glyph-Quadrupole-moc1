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
  const instructionsOverlay = document.getElementById("instructions-overlay");
  const winOverlay = document.getElementById("win-overlay");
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
  const btnSound = document.getElementById("btn-sound");
  const btnReplay = document.getElementById("btn-replay");
  const btnNext = document.getElementById("btn-next");

  const engine = window.GlyphEngine.createEngine();
  const particles = window.GlyphParticles.createSystem();
  const renderer = window.GlyphRenderer.createRenderer(canvas, particles);

  let hovered = null;
  let started = false;
  let elapsedSeconds = 0;
  let lives = 3;
  let lastTime = performance.now();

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
    timerValue.textContent = formatTime(elapsedSeconds);
    livesValue.textContent = "♦ ".repeat(lives).trim() || "—";
    bondsValue.textContent = `${pct}%`;
    ionBar.style.width = `${pct}%`;
    movesValue.textContent = `${s.moves}`;

    obSol.className = `ob-dot sol${pct >= 25 ? " active" : ""}`;
    obAeth.className = `ob-dot aeth${pct >= 50 ? " active" : ""}`;
    obTerr.className = `ob-dot terr${pct >= 75 ? " active" : ""}`;
    obPyre.className = `ob-dot pyre${pct >= 100 ? " active" : ""}`;

    btnUndo.disabled = !s.canUndo || s.won;
    btnUndo.style.opacity = btnUndo.disabled ? "0.45" : "1";
  }

  function showWinOverlay() {
    const s = engine.getState();
    const stars = engine.getStars();
    winStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    winTitle.textContent = s.levelIndex + 1 < window.GlyphLevels.getPresetCount()
      ? "Equilibrium Reached"
      : "Chamber Harmonized";
    winSummary.textContent = `Completed Level ${s.levelIndex + 1} in ${s.moves} moves (Par: ${s.level.par}).`;
    winOverlay.classList.add("visible");
  }

  function loadLevel(index) {
    winOverlay.classList.remove("visible");
    elapsedSeconds = 0;
    lives = 3;
    engine.loadLevel(index);
    updateHUD();
  }

  function celebrateWin() {
    const s = engine.getState();
    for (let r = 0; r < s.level.size; r++) {
      for (let c = 0; c < s.level.size; c++) {
        const pt = renderer.getTileCenter(r, c);
        const color = (r + c) % 2 === 0 ? "#38e8ff" : "#ffb84d";
        particles.burst(pt.x, pt.y, color, 8, 150);
      }
    }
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
    const hit = renderer.hitTest(e.clientX, e.clientY);
    if (hit) {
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
    started = true;
    window.GlyphAudio.unlock();
    window.GlyphAudio.bond();
    startOverlay.classList.remove("visible");
    instructionsOverlay.classList.remove("visible");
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

  btnSound.addEventListener("click", () => {
    const on = window.GlyphAudio.toggle();
    btnSound.textContent = on ? "🔊 Sound" : "🔇 Muted";
    btnSound.classList.toggle("muted", !on);
  });

  btnReplay.addEventListener("click", () => {
    loadLevel(engine.getState().levelIndex);
  });

  btnNext.addEventListener("click", () => {
    loadLevel(engine.getState().levelIndex + 1);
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
    if (key === "z") btnUndo.click();
    else if (key === "h") btnHint.click();
    else if (key === "r") btnReset.click();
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
    if (started && !engine.getState().won) {
      elapsedSeconds += dt;
      timerValue.textContent = formatTime(elapsedSeconds);
    }
    renderer.render(engine.getState(), hovered, now / 1000);

    requestAnimationFrame(loop);
  }

  // Boot
  renderer.resize();
  loadLevel(0);
  requestAnimationFrame(loop);
})();
