/**
 * Procedural ancient sandstone monolith courtyard backdrop for Glyph Quadrupole.
 * Renders sunset sky, volumetric sun rays, layered distant mountains,
 * weathered stone pillars, desert ruins, sandy ground, and flickering braziers.
 */
window.GlyphEnvironment = (function () {
  function drawSky(ctx, width, height, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#2f1712");
    sky.addColorStop(0.24, "#6e3018");
    sky.addColorStop(0.46, "#b85c24");
    sky.addColorStop(0.64, "#e69a42");
    sky.addColorStop(0.76, "#f5ca7a");
    sky.addColorStop(1, "#7d4c26");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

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

  function drawCourtyardFrame(ctx, boardRect, time) {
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
  }

  return {
    drawBackdrop(ctx, width, height, time) {
      drawSky(ctx, width, height, time);
      drawMountains(ctx, width, height);
      drawSandyGround(ctx, width, height);
      drawRuins(ctx, width, height);
    },
    drawCourtyardFrame
  };
})();
