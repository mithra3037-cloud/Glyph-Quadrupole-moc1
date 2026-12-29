/**
 * Procedural ancient sandstone monolith courtyard backdrop for Glyph Quadrupole.
 * Renders sunset sky, volumetric sun rays, layered distant mountains,
 * weathered stone pillars, desert ruins, sandy ground, and flickering braziers.
 */
window.GlyphEnvironment = (function () {
  function drawSky(ctx, width, height, time, levelIndex = 0) {
    const isStorm = levelIndex >= 1;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    if (isStorm) {
      sky.addColorStop(0, "#140c10");
      sky.addColorStop(0.28, "#381c14");
      sky.addColorStop(0.52, "#6b3119");
      sky.addColorStop(0.72, "#9c5226");
      sky.addColorStop(1, "#3b2012");
    } else {
      sky.addColorStop(0, "#2f1712");
      sky.addColorStop(0.24, "#6e3018");
      sky.addColorStop(0.46, "#b85c24");
      sky.addColorStop(0.64, "#e69a42");
      sky.addColorStop(0.76, "#f5ca7a");
      sky.addColorStop(1, "#7d4c26");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Blowing sand streaks (gentle golden drift on Level 1, stronger storm gusts on Level 2+)
    ctx.save();
    const streakCount = isStorm ? 18 : 7;
    const baseSpeed = isStorm ? 175 : 55;
    ctx.strokeStyle = isStorm ? "rgba(235, 178, 108, 0.20)" : "rgba(255, 222, 152, 0.09)";
    ctx.lineWidth = isStorm ? 2 : 1.4;
    ctx.lineCap = "round";
    for (let i = 0; i < streakCount; i++) {
      const sy = ((i * 67 + time * (isStorm ? 12 : 5)) % height);
      const sx = ((i * 190 - time * (baseSpeed + (i % 4) * 28)) % (width + 240) + width + 240) % (width + 240) - 120;
      const len = (isStorm ? 75 : 48) + (i % 3) * (isStorm ? 45 : 26);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy + (isStorm ? 7 : 3));
      ctx.stroke();
    }
    ctx.restore();

    // Radiant low sun near center-right horizon
    const sunX = width * 0.68;
    const sunY = height * 0.44;
    const sunR = Math.min(width, height) * 0.28;
    const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.06, sunX, sunY, sunR * 1.9);
    halo.addColorStop(0, "rgba(255, 248, 214, 0.95)");
    halo.addColorStop(0.2, "rgba(255, 212, 128, 0.72)");
    halo.addColorStop(0.5, "rgba(238, 134, 52, 0.26)");
    halo.addColorStop(1, "rgba(238, 134, 52, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Crisp sun disk
    ctx.fillStyle = "rgba(255, 250, 224, 0.92)";
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.max(22, Math.min(width, height) * 0.055), 0, Math.PI * 2);
    ctx.fill();

    // Volumetric atmospheric sunbeams sweeping diagonally
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(time * 0.22 + i * 1.4) * 18;
      const startX = sunX - 60 + i * 38 + sway;
      const beamW = 70 + i * 26;
      const beamGrad = ctx.createLinearGradient(startX, sunY, startX - height * 0.55, height);
      beamGrad.addColorStop(0, "rgba(255, 224, 150, 0.10)");
      beamGrad.addColorStop(0.55, "rgba(244, 170, 82, 0.05)");
      beamGrad.addColorStop(1, "rgba(244, 170, 82, 0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX + beamW, 0);
      ctx.lineTo(startX - height * 0.45 + beamW * 1.9, height);
      ctx.lineTo(startX - height * 0.45 - beamW * 0.35, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMountainLayer(ctx, width, height, baseRatio, points, color, hazeColor) {
    const baseY = height * baseRatio;
    const grad = ctx.createLinearGradient(0, baseY - height * 0.2, 0, height * (baseRatio + 0.16));
    grad.addColorStop(0, color);
    grad.addColorStop(1, hazeColor);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i < points.length; i++) {
      const [px, py] = points[i];
      ctx.lineTo(px * width, baseY - py * height);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  function drawMountains(ctx, width, height) {
    // Far dusty mountain range
    drawMountainLayer(
      ctx,
      width,
      height,
      0.55,
      [
        [0.0, 0.09], [0.09, 0.14], [0.18, 0.11], [0.28, 0.17],
        [0.37, 0.12], [0.46, 0.19], [0.56, 0.13], [0.66, 0.10],
        [0.77, 0.16], [0.86, 0.13], [0.94, 0.18], [1.0, 0.11]
      ],
      "#8c4727",
      "#cf803d"
    );

    // Mid-distance sandstone mesas and jagged ridges
    drawMountainLayer(
      ctx,
      width,
      height,
      0.60,
      [
        [0.0, 0.07], [0.07, 0.11], [0.14, 0.11], [0.19, 0.06],
        [0.27, 0.09], [0.35, 0.13], [0.42, 0.12], [0.48, 0.05],
        [0.58, 0.08], [0.71, 0.07], [0.79, 0.12], [0.85, 0.12],
        [0.92, 0.08], [1.0, 0.10]
      ],
      "#6f371c",
      "#b5672d"
    );

    // Horizon atmospheric haze band
    const haze = ctx.createLinearGradient(0, height * 0.48, 0, height * 0.68);
    haze.addColorStop(0, "rgba(245, 186, 98, 0)");
    haze.addColorStop(0.5, "rgba(245, 186, 98, 0.24)");
    haze.addColorStop(1, "rgba(214, 134, 62, 0)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, height * 0.48, width, height * 0.2);
  }

  function drawSandyGround(ctx, width, height) {
    const horizonY = height * 0.58;
    const sand = ctx.createLinearGradient(0, horizonY, 0, height);
    sand.addColorStop(0, "#c87b39");
    sand.addColorStop(0.28, "#a65e29");
    sand.addColorStop(0.68, "#7b421c");
    sand.addColorStop(1, "#4a2511");
    ctx.fillStyle = sand;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Soft wind-rippled desert dunes
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const y = horizonY + (i + 0.5) * ((height - horizonY) / 6);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 206, 128, 0.12)" : "rgba(62, 28, 12, 0.22)";
      ctx.lineWidth = 2 + i * 0.7;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const wave = Math.sin(x * 0.008 + i * 1.9) * (6 + i * 2);
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Subtle courtyard perspective stone paving lines
    ctx.save();
    const vanishX = width * 0.5;
    const vanishY = horizonY - height * 0.04;
    ctx.strokeStyle = "rgba(58, 28, 12, 0.24)";
    ctx.lineWidth = 1.4;
    for (let i = -7; i <= 7; i++) {
      ctx.beginPath();
      ctx.moveTo(vanishX + i * 26, horizonY);
      ctx.lineTo(vanishX + i * 170, height);
      ctx.stroke();
    }
    for (let row = 1; row <= 6; row++) {
      const t = (row / 6) * (row / 6);
      const y = horizonY + t * (height - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPillar(ctx, x, baseY, w, h, broken = false, sunlitSide = "right") {
    ctx.save();
    // Ground cast shadow
    ctx.fillStyle = "rgba(38, 18, 8, 0.36)";
    ctx.beginPath();
    ctx.ellipse(x - w * 0.45, baseY + 6, w * 1.15, w * 0.26, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Pillar body gradient
    const grad = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    if (sunlitSide === "right") {
      grad.addColorStop(0, "#4c2714");
      grad.addColorStop(0.45, "#874b24");
      grad.addColorStop(0.84, "#c9823c");
      grad.addColorStop(1, "#efc06e");
    } else {
      grad.addColorStop(0, "#efc06e");
      grad.addColorStop(0.18, "#c9823c");
      grad.addColorStop(0.55, "#874b24");
      grad.addColorStop(1, "#4c2714");
    }

    const topY = baseY - h;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.5, baseY);
    ctx.lineTo(x - w * 0.45, topY + (broken ? w * 0.5 : 0));
    if (broken) {
      ctx.lineTo(x - w * 0.14, topY + w * 0.15);
      ctx.lineTo(x + w * 0.16, topY + w * 0.6);
      ctx.lineTo(x + w * 0.45, topY + w * 0.22);
    } else {
      ctx.lineTo(x + w * 0.45, topY);
    }
    ctx.lineTo(x + w * 0.5, baseY);
    ctx.closePath();
    ctx.fill();

    // Vertical fluting lines
    ctx.strokeStyle = "rgba(44, 20, 9, 0.34)";
    ctx.lineWidth = Math.max(1, w * 0.045);
    for (let i = -2; i <= 2; i++) {
      const fx = x + i * (w * 0.16);
      ctx.beginPath();
      ctx.moveTo(fx, baseY - 10);
      ctx.lineTo(fx, topY + (broken ? w * 0.55 : 14));
      ctx.stroke();
    }

    // Stepped base plinth
    ctx.fillStyle = "#5c3018";
    ctx.fillRect(x - w * 0.64, baseY - w * 0.26, w * 1.28, w * 0.26);
    ctx.fillStyle = "#a35e2b";
    ctx.fillRect(x - w * 0.58, baseY - w * 0.38, w * 1.16, w * 0.12);

    // Capital on intact pillars
    if (!broken) {
      ctx.fillStyle = "#9d5a29";
      ctx.fillRect(x - w * 0.62, topY - w * 0.2, w * 1.24, w * 0.2);
      ctx.fillStyle = "#d99445";
      ctx.fillRect(x - w * 0.7, topY - w * 0.32, w * 1.4, w * 0.12);
    }

    ctx.restore();
  }

  function drawRuins(ctx, width, height) {
    // Only draw prominent framing pillars when viewport has horizontal room
    const scale = Math.min(1.15, Math.max(0.55, width / 1200));

    // Left courtyard colonnade
    const lBase = height * 0.76;
    drawPillar(ctx, width * 0.06, lBase + 26, 48 * scale, 260 * scale, false, "right");
    drawPillar(ctx, width * 0.145, lBase - 18, 38 * scale, 185 * scale, true, "right");
    drawPillar(ctx, width * 0.22, lBase - 54, 28 * scale, 130 * scale, true, "right");

    // Right courtyard colonnade
    const rBase = height * 0.76;
    drawPillar(ctx, width * 0.94, rBase + 26, 48 * scale, 240 * scale, true, "right");
    drawPillar(ctx, width * 0.855, rBase - 18, 38 * scale, 205 * scale, false, "right");
    drawPillar(ctx, width * 0.78, rBase - 54, 28 * scale, 145 * scale, false, "right");

    // Broken stone arch lintel on far right mid-ground
    ctx.save();
    ctx.fillStyle = "#6e381c";
    ctx.fillRect(width * 0.77, rBase - 54 - 145 * scale - 14, width * 0.09, 14 * scale);
    ctx.fillStyle = "#c9833d";
    ctx.fillRect(width * 0.77, rBase - 54 - 145 * scale - 14, width * 0.09, 4 * scale);
    ctx.restore();

    // Scattered sandstone rubble near foreground edges
    ctx.save();
    const rocks = [
      [0.08, 0.86, 26, 13], [0.16, 0.91, 18, 10], [0.89, 0.88, 28, 14], [0.82, 0.92, 16, 9]
    ];
    for (const [rx, ry, rw, rh] of rocks) {
      const px = rx * width;
      const py = ry * height;
      ctx.fillStyle = "rgba(38, 18, 8, 0.35)";
      ctx.beginPath();
      ctx.ellipse(px - 3, py + rh * 0.5, rw * 0.9, rh * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createLinearGradient(px - rw, py - rh, px + rw, py + rh);
      g.addColorStop(0, "#d49147");
      g.addColorStop(1, "#4e2813");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(px - rw / 2, py - rh / 2, rw, rh, 4);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBrazier(ctx, x, y, time, phase) {
    ctx.save();
    // Stone bowl
    ctx.fillStyle = "#4d2814";
    ctx.beginPath();
    ctx.moveTo(x - 14, y);
    ctx.lineTo(x + 14, y);
    ctx.lineTo(x + 9, y + 11);
    ctx.lineTo(x - 9, y + 11);
    ctx.closePath();
    ctx.fill();

    // Flickering glow
    const flicker = 0.86 + Math.sin(time * 9 + phase) * 0.14;
    const glow = ctx.createRadialGradient(x, y - 6, 2, x, y - 6, 34 * flicker);
    glow.addColorStop(0, "rgba(255, 232, 140, 0.9)");
    glow.addColorStop(0.4, "rgba(255, 140, 40, 0.45)");
    glow.addColorStop(1, "rgba(255, 110, 20, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 6, 34 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Flame tongue
    ctx.fillStyle = "#ffe699";
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.quadraticCurveTo(x - 2, y - 16 * flicker, x, y - 20 * flicker);
    ctx.quadraticCurveTo(x + 3, y - 14 * flicker, x + 6, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCourtyardFrame(ctx, boardRect, time, state) {
    const pad = 18;
    const x = boardRect.x - pad;
    const y = boardRect.y - pad;
    const w = boardRect.size + pad * 2;
    const h = boardRect.size + pad * 2;

    ctx.save();
    // Deep cast shadow on sandy ground
    ctx.fillStyle = "rgba(32, 14, 6, 0.55)";
    ctx.beginPath();
    ctx.roundRect(x - 10, y + 14, w + 20, h + 16, 24);
    ctx.fill();

    // Outer stepped sandstone monolith frame
    const frameGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    frameGrad.addColorStop(0, "#7a4420");
    frameGrad.addColorStop(0.5, "#593016");
    frameGrad.addColorStop(1, "#3b1e0e");
    ctx.fillStyle = frameGrad;
    ctx.strokeStyle = "rgba(242, 190, 102, 0.55)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 20);
    ctx.fill();
    ctx.stroke();

    // Inner recessed obsidian-sandstone court floor
    ctx.fillStyle = "rgba(32, 17, 9, 0.72)";
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 8, w - 16, h - 16, 14);
    ctx.fill();

    ctx.restore();

    // Corner braziers framing the monolith court
    drawBrazier(ctx, x + 10, y - 6, time, 0.3);
    drawBrazier(ctx, x + w - 10, y - 6, time, 2.1);

    // Store obelisk hit zones so mouse clicking can toggle/flip individual poles
    const obH = Math.max(58, Math.min(92, boardRect.tileSize * 0.78));
    const obW = Math.max(18, obH * 0.28);
    const progress = state && state.totalEdges > 0 ? state.bondCount / state.totalEdges : 0;
    const controls = state && state.obeliskControls ? state.obeliskControls : null;
    const defs = [
      { id: 0, name: "SOL", x: x - obW * 1.05, baseY: y + obH * 0.62, h: obH, activeColor: "#ffb84d", inactiveColor: "#6a4c36", symbol: "sun", defaultActive: progress >= 0.25, phase: 0.0 },
      { id: 1, name: "AETH", x: x + w + obW * 1.05, baseY: y + obH * 0.62, h: obH, activeColor: "#38e8ff", inactiveColor: "#4f5a60", symbol: "wave", defaultActive: progress >= 0.50, phase: 1.6 },
      { id: 2, name: "TERR", x: x - obW * 1.05, baseY: y + h - 4, h: obH * 0.96, activeColor: "#4ef2a8", inactiveColor: "#4c5c4f", symbol: "chevron", defaultActive: progress >= 0.75, phase: 3.1 },
      { id: 3, name: "PYRE", x: x + w + obW * 1.05, baseY: y + h - 4, h: obH * 0.96, activeColor: "#ff7d47", inactiveColor: "#664336", symbol: "flame", defaultActive: progress >= 1.00, phase: 4.7 }
    ];

    window.GlyphEnvironment._obeliskHitBoxes = defs.map((d) => ({
      id: d.id,
      name: d.name,
      cx: d.x,
      cy: d.baseY - d.h * 0.5,
      left: d.x - obW * 1.1,
      right: d.x + obW * 1.1,
      top: d.baseY - d.h - obW,
      bottom: d.baseY + 18
    }));

    for (const d of defs) {
      const ctrl = controls ? controls[d.id] : null;
      const active = ctrl ? ctrl.active : d.defaultActive;
      const polarity = ctrl ? ctrl.polarity : (d.id % 2 === 0 ? 1 : -1);
      const selected = ctrl ? ctrl.selected : false;
      const pulseBoost = ctrl ? ctrl.pulse : 0;

      drawObeliskPole(ctx, d.x, d.baseY, obW, d.h, {
        name: d.name,
        activeColor: d.activeColor,
        inactiveColor: d.inactiveColor,
        symbol: d.symbol,
        active,
        polarity,
        selected,
        pulseBoost,
        time,
        phase: d.phase
      });
    }
  }

  function drawEtchedSymbol(ctx, symbol, x, y, r, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (symbol === "sun") {
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.8, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.8, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (symbol === "wave") {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, -Math.PI * 0.75, Math.PI * 0.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, 0);
      ctx.lineTo(r * 0.5, 0);
      ctx.stroke();
    } else if (symbol === "chevron") {
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, r * 0.2);
      ctx.lineTo(0, -r * 0.6);
      ctx.lineTo(r * 0.7, r * 0.2);
      ctx.moveTo(-r * 0.5, r * 0.7);
      ctx.lineTo(0, r * 0.1);
      ctx.lineTo(r * 0.5, r * 0.7);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.85);
      ctx.quadraticCurveTo(r * 0.8, 0, 0, r * 0.75);
      ctx.quadraticCurveTo(-r * 0.8, 0, 0, -r * 0.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawObeliskPole(ctx, x, baseY, w, h, cfg) {
    const { activeColor, inactiveColor, symbol, active, polarity = 1, selected = false, pulseBoost = 0, time, phase, name } = cfg;
    const color = active ? activeColor : inactiveColor;
    const pulse = active ? Math.min(1, 0.72 + Math.sin(time * 4.2 + phase) * 0.24 + pulseBoost * 0.35) : (0.34 + pulseBoost * 0.45);
    const altPolarity = polarity > 0 ? "+" : "−";

    ctx.save();
    // Selection highlight ring around currently focused obelisk
    if (selected) {
      ctx.strokeStyle = "#fff1d6";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.roundRect(x - w * 0.95, baseY - h - w * 1.05, w * 1.9, h + w * 1.05 + 18, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Immediate adjustment flash scale
    if (pulseBoost > 0.01) {
      const s = 1 + pulseBoost * 0.08;
      ctx.translate(x, baseY - h * 0.5);
      ctx.scale(s, s);
      ctx.translate(-x, -(baseY - h * 0.5));
    }
    // Cast shadow
    ctx.fillStyle = "rgba(32, 14, 6, 0.45)";
    ctx.beginPath();
    ctx.ellipse(x - w * 0.42, baseY + 5, w * 1.2, w * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Active ambient aura behind obelisk
    if (active) {
      const aura = ctx.createRadialGradient(x, baseY - h * 0.6, 2, x, baseY - h * 0.6, h * 0.85);
      aura.addColorStop(0, color + "55");
      aura.addColorStop(1, color + "00");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, baseY - h * 0.6, h * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two-tier stepped sandstone plinth
    ctx.fillStyle = "#3f2010";
    ctx.fillRect(x - w * 0.82, baseY - 9, w * 1.64, 9);
    ctx.fillStyle = "#6e3b1d";
    ctx.fillRect(x - w * 0.68, baseY - 15, w * 1.36, 6);

    // Tapered sandstone shaft with left shadow & right sunlit bevel
    const shaftTop = baseY - h;
    const grad = ctx.createLinearGradient(x - w * 0.55, 0, x + w * 0.55, 0);
    grad.addColorStop(0, "#462311");
    grad.addColorStop(0.45, "#8e5125");
    grad.addColorStop(0.82, "#d18f44");
    grad.addColorStop(1, "#f2c374");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.54, baseY - 15);
    ctx.lineTo(x - w * 0.36, shaftTop);
    ctx.lineTo(x + w * 0.36, shaftTop);
    ctx.lineTo(x + w * 0.54, baseY - 15);
    ctx.closePath();
    ctx.fill();

    // Recessed inner carved panel
    ctx.fillStyle = "rgba(38, 19, 9, 0.36)";
    ctx.beginPath();
    ctx.moveTo(x - w * 0.24, baseY - 22);
    ctx.lineTo(x - w * 0.16, shaftTop + 10);
    ctx.lineTo(x + w * 0.16, shaftTop + 10);
    ctx.lineTo(x + w * 0.24, baseY - 22);
    ctx.closePath();
    ctx.fill();

    // Etched glowing rune symbol + alternating field polarity glyph
    ctx.shadowColor = color;
    ctx.shadowBlur = active ? 14 : 0;
    const symY = baseY - 15 - (h - 22) * 0.58;
    drawEtchedSymbol(ctx, symbol, x, symY, Math.max(4.5, w * 0.24), color, pulse);

    // Alternating +/- field indicator etched lower on shaft
    const polY = baseY - 15 - (h - 22) * 0.24;
    ctx.strokeStyle = color;
    ctx.globalAlpha = active ? pulse : 0.38;
    ctx.lineWidth = 1.8;
    const pr = Math.max(3, w * 0.16);
    ctx.beginPath();
    ctx.moveTo(x - pr, polY);
    ctx.lineTo(x + pr, polY);
    if (altPolarity === "+") {
      ctx.moveTo(x, polY - pr);
      ctx.lineTo(x, polY + pr);
    }
    ctx.stroke();

    // Pyramidion capstone
    ctx.globalAlpha = 1;
    ctx.fillStyle = active ? color : "#5a3c28";
    ctx.shadowBlur = active ? 18 : 0;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.38, shaftTop);
    ctx.lineTo(x, shaftTop - w * 0.92);
    ctx.lineTo(x + w * 0.38, shaftTop);
    ctx.closePath();
    ctx.fill();

    // Status label underneath plinth
    ctx.shadowBlur = 0;
    ctx.font = "700 9px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = active ? color : "rgba(214, 178, 134, 0.55)";
    ctx.fillText(name, x, baseY + 12);
    ctx.restore();
  }

  function drawEnergyTubeAndNodes(ctx, boardRect, state, time) {
    const { x, y, size } = boardRect;
    const ratio = state.totalEdges > 0 ? state.bondCount / state.totalEdges : 0;

    // Two-node quadrupole core rings in the recessed court behind the grid
    const nodeA = { x: x + size * 0.14, y: y + size * 0.16 }; // Start node
    const nodeB = { x: x + size * 0.86, y: y + size * 0.84 }; // Destination node
    const core1 = { x: x + size * 0.34, y: y + size * 0.5 };
    const core2 = { x: x + size * 0.66, y: y + size * 0.5 };

    // Dynamic ion-influence field lines from each active obelisk pole
    const controls = state && state.obeliskControls ? state.obeliskControls : null;
    const boxes = window.GlyphEnvironment._obeliskHitBoxes || [];
    let posCount = 0;
    let negCount = 0;
    const configParts = [];

    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      const ctrl = controls ? controls[i] : null;
      const active = ctrl ? ctrl.active : (i < 4);
      const polarity = ctrl ? ctrl.polarity : (i === 0 || i === 3 ? 1 : -1);
      if (polarity > 0) posCount++;
      else negCount++;
      configParts.push(`${box.name} ${polarity > 0 ? "+" : "−"}`);

      if (!active) continue;
      const target = i % 2 === 0 ? core1 : core2;
      const col = polarity > 0 ? "#ffb84d" : "#38e8ff";

      ctx.save();
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.42 + 0.12 * Math.sin(time * 4 + i);
      ctx.lineWidth = 2.2;
      ctx.shadowColor = col;
      ctx.shadowBlur = 8;
      ctx.setLineDash([7, 9]);
      // + pushes outward toward core, - pulls inward toward obelisk
      ctx.lineDashOffset = polarity > 0 ? -time * 38 : time * 38;
      ctx.beginPath();
      ctx.moveTo(box.cx, box.cy);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated directional pulse bead along each active field line
      const rawBead = (time * 0.65 + i * 0.25) % 1;
      const beadT = polarity > 0 ? rawBead : 1 - rawBead;
      const bx = box.cx + (target.x - box.cx) * beadT;
      const by = box.cy + (target.y - box.cy) * beadT;
      ctx.fillStyle = "#fff8e8";
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Field configuration status readout beneath the central monolith court
    if (configParts.length === 4) {
      const balanced = posCount === 2 && negCount === 2;
      const windSuffix = (state && state.levelIndex >= 1)
        ? `   |   WIND: ${Math.sin(time * 0.45) >= 0 ? "→ BOOST" : "← HEADWIND"}`
        : "";
      const banner = `${configParts.join("  ·  ")}   |   ${balanced ? "BALANCED QUADRUPOLE (2+/2−)" : `UNBALANCED (${posCount}+/${negCount}−)`}${windSuffix}`;
      ctx.save();
      ctx.font = "700 10px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = balanced ? "#7cffc2" : "#ffd175";
      ctx.fillText(banner, x + size / 2, y + size + 30);
      ctx.restore();
    }

    // Moving desert wind zone band on Level 2+
    if (state && state.levelIndex >= 1) {
      const windDir = Math.sin(time * 0.45) >= 0 ? 1 : -1;
      const bandW = size * 0.28;
      const bandX = x + ((Math.sin(time * 0.32) + 1) / 2) * (size - bandW);
      ctx.save();
      const wGrad = ctx.createLinearGradient(bandX, y, bandX + bandW, y);
      wGrad.addColorStop(0, "rgba(235, 178, 108, 0)");
      wGrad.addColorStop(0.5, "rgba(235, 178, 108, 0.16)");
      wGrad.addColorStop(1, "rgba(235, 178, 108, 0)");
      ctx.fillStyle = wGrad;
      ctx.fillRect(bandX, y, bandW, size);

      // Animated wind direction chevrons inside the moving zone
      ctx.strokeStyle = "rgba(255, 224, 150, 0.55)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const wy = y + size * (0.24 + i * 0.26);
        const wx = bandX + bandW * 0.5 + Math.sin(time * 5 + i) * 14 * windDir;
        ctx.beginPath();
        ctx.moveTo(wx - 8 * windDir, wy - 6);
        ctx.lineTo(wx + 6 * windDir, wy);
        ctx.lineTo(wx - 8 * windDir, wy + 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Winding S-curve energy pathway connecting Start -> Core 1 -> Core 2 -> Destination
    const pathPts = [
      nodeA,
      { x: x + size * 0.08, y: y + size * 0.5 },
      core1,
      { x: x + size * 0.5, y: y + size * 0.24 },
      core2,
      { x: x + size * 0.92, y: y + size * 0.5 },
      nodeB
    ];

    function traceSmoothPath() {
      ctx.beginPath();
      ctx.moveTo(pathPts[0].x, pathPts[0].y);
      for (let i = 1; i < pathPts.length - 1; i++) {
        const xc = (pathPts[i].x + pathPts[i + 1].x) / 2;
        const yc = (pathPts[i].y + pathPts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pathPts[i].x, pathPts[i].y, xc, yc);
      }
      const last = pathPts[pathPts.length - 1];
      ctx.lineTo(last.x, last.y);
    }

    ctx.save();
    // Recessed stone channel
    traceSmoothPath();
    ctx.strokeStyle = "rgba(32, 16, 8, 0.72)";
    ctx.lineWidth = Math.max(12, size * 0.036);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    // Bronze outer tube casing
    traceSmoothPath();
    ctx.strokeStyle = "rgba(218, 158, 82, 0.42)";
    ctx.lineWidth = Math.max(8, size * 0.026);
    ctx.stroke();

    // Glowing inner energy stream (intensifies as bonds connect)
    const flowGrad = ctx.createLinearGradient(nodeA.x, nodeA.y, nodeB.x, nodeB.y);
    flowGrad.addColorStop(0, "#ffb84d");
    flowGrad.addColorStop(0.5, ratio >= 1 ? "#7cffc2" : "#ffe08a");
    flowGrad.addColorStop(1, "#38e8ff");
    traceSmoothPath();
    ctx.strokeStyle = flowGrad;
    ctx.globalAlpha = 0.28 + ratio * 0.58;
    ctx.shadowColor = ratio >= 1 ? "#7cffc2" : "#ffb84d";
    ctx.shadowBlur = 10 + ratio * 16;
    ctx.lineWidth = Math.max(3, size * 0.011);
    ctx.setLineDash([14, 14]);
    ctx.lineDashOffset = -time * (28 + ratio * 56);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    function getPointAlongTube(u) {
      const clamped = Math.max(0, Math.min(1, u));
      const totalSegs = pathPts.length - 1;
      const scaled = clamped * totalSegs;
      const idx = Math.min(totalSegs - 1, Math.floor(scaled));
      const localT = scaled - idx;
      const p0 = pathPts[idx];
      const p1 = pathPts[idx + 1];
      return {
        x: p0.x + (p1.x - p0.x) * localT,
        y: p0.y + (p1.y - p0.y) * localT
      };
    }

    // Glowing ion particle traveling strictly inside the winding energy tube
    const activeCount = controls ? controls.filter((c) => c.active).length : 4;
    const netPolarity = posCount - negCount;
    const dir = netPolarity < 0 ? -1 : 1; // Negative net field reverses ion flow
    const ionSpeed = 0.14 + activeCount * 0.045 + ratio * 0.18;
    const rawPos = (time * ionSpeed * dir) % 1;
    const ionU = rawPos < 0 ? rawPos + 1 : rawPos;
    const ionColor = ratio >= 1 ? "#7cffc2" : (dir > 0 ? "#ffe07d" : "#38e8ff");

    // Smooth glowing particle trail strictly inside the tube
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const trailSteps = 18;
    for (let s = trailSteps; s >= 1; s--) {
      const trailRaw = (ionU - dir * s * 0.015) % 1;
      const trailU = trailRaw < 0 ? trailRaw + 1 : trailRaw;
      const tp = getPointAlongTube(trailU);
      const frac = 1 - s / (trailSteps + 1);
      ctx.globalAlpha = frac * 0.7;
      ctx.fillStyle = ionColor;
      ctx.shadowColor = ionColor;
      ctx.shadowBlur = 12 * frac;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, Math.max(2, size * 0.009 * (0.35 + frac * 0.75)), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";

    // Main glowing ion core orb
    const ionPt = getPointAlongTube(ionU);
    const ionR = Math.max(5.5, size * 0.016);
    const halo = ctx.createRadialGradient(ionPt.x, ionPt.y, 1, ionPt.x, ionPt.y, ionR * 2.4);
    halo.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    halo.addColorStop(0.35, ionColor);
    halo.addColorStop(1, "rgba(255, 184, 77, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ionPt.x, ionPt.y, ionR * 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = ionColor;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(ionPt.x, ionPt.y, ionR * 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Pathway detection: milestone progress nodes along Start -> Central -> Destination
    const milestones = [
      { label: "START", u: 0.0, pt: getPointAlongTube(0.0), col: "#ffb84d", reached: ionU >= 0.02 },
      { label: "CORE", u: 0.5, pt: getPointAlongTube(0.5), col: "#7cffc2", reached: ionU >= 0.48 },
      { label: "GOAL", u: 1.0, pt: getPointAlongTube(1.0), col: "#38e8ff", reached: ionU >= 0.94 }
    ];
    for (const m of milestones) {
      const passing = Math.abs(ionU - m.u) < 0.08;
      const r = passing ? 11 : (m.reached ? 9 : 7);
      ctx.save();
      ctx.fillStyle = m.reached ? m.col : "#3a2214";
      ctx.strokeStyle = m.col;
      ctx.lineWidth = m.reached ? 2.5 : 1.6;
      ctx.shadowColor = m.col;
      ctx.shadowBlur = passing ? 22 : (m.reached ? 12 : 0);
      ctx.beginPath();
      ctx.arc(m.pt.x, m.pt.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Two-node quadrupole core rings
    for (const [pt, col] of [[core1, "#ffb84d"], [core2, "#38e8ff"]]) {
      const r = Math.max(18, size * 0.08);
      ctx.globalAlpha = 0.24 + ratio * 0.28;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r + Math.sin(time * 2.5) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Glowing START and DESTINATION node indicators outside the frame corners
    ctx.globalAlpha = 1;
    const badgeStart = { x: x - 18, y: y + 18 };
    const badgeEnd = { x: x + size + 18, y: y + size - 18 };
    for (const [pt, col, label] of [
      [badgeStart, "#ffb84d", "START"],
      [badgeEnd, "#38e8ff", "GOAL"]
    ]) {
      ctx.fillStyle = "#2b160b";
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = col;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "700 10px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff1d6";
      ctx.fillText(label, pt.x, pt.y + 24);
    }

    ctx.restore();
  }

  return {
    _obeliskHitBoxes: [],
    hitTestObelisk(x, y) {
      for (const box of this._obeliskHitBoxes) {
        if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) {
          return box;
        }
      }
      return null;
    },
    drawBackdrop(ctx, width, height, time, levelIndex = 0) {
      drawSky(ctx, width, height, time, levelIndex);
      drawMountains(ctx, width, height);
      drawSandyGround(ctx, width, height);
      drawRuins(ctx, width, height);
    },
    drawCourtyardFrame,
    drawEnergyTubeAndNodes
  };
})();
