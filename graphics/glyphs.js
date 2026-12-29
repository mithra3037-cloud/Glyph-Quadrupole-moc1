/**
 * Procedural vector glyph and quadrupole node drawing routines.
 */
window.GlyphArt = (function () {
  const POS_COLOR = "#ffb84d";
  const NEG_COLOR = "#38e8ff";
  const LOCK_FRAME = "#c48a47";

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawPoleSymbol(ctx, polarity, x, y, radius) {
    const color = polarity > 0 ? POS_COLOR : NEG_COLOR;
    ctx.save();
    ctx.translate(x, y);

    // Outer halo
    ctx.fillStyle = polarity > 0 ? "rgba(255,184,77,0.18)" : "rgba(56,232,255,0.18)";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.38, 0, Math.PI * 2);
    ctx.fill();

    // Node disk
    ctx.fillStyle = "#0a1120";
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.8, radius * 0.22);
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // + or - sign
    ctx.shadowBlur = 0;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1.8, radius * 0.24);
    const s = radius * 0.48;
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.lineTo(s, 0);
    if (polarity > 0) {
      ctx.moveTo(0, -s);
      ctx.lineTo(0, s);
    }
    ctx.stroke();

    ctx.restore();
  }

  function drawTile(ctx, tile, cx, cy, tileSize, options = {}) {
    const { isHovered = false, isHint = false, time = 0, won = false } = options;
    const half = tileSize / 2;
    const pad = tileSize * 0.08;
    const inner = tileSize - pad * 2;
    const corner = Math.max(8, tileSize * 0.14);

    ctx.save();
    ctx.translate(cx, cy);

    // Pulse scale on rotate
    const scale = 1 + tile.pulse * 0.045;
    ctx.scale(scale, scale);

    // Tile base: carved sandstone monolith slab
    roundedRect(ctx, -half + pad, -half + pad, inner, inner, corner);
    const grad = ctx.createLinearGradient(-half, -half, half, half);
    if (tile.locked) {
      grad.addColorStop(0, "rgba(74, 46, 26, 0.96)");
      grad.addColorStop(1, "rgba(38, 22, 12, 0.96)");
    } else if (isHovered) {
      grad.addColorStop(0, "rgba(116, 70, 34, 0.97)");
      grad.addColorStop(1, "rgba(58, 32, 16, 0.97)");
    } else {
      grad.addColorStop(0, "rgba(92, 54, 27, 0.94)");
      grad.addColorStop(1, "rgba(44, 24, 12, 0.94)");
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // Border glow
    if (isHint) {
      const glow = 0.6 + Math.sin(time * 7) * 0.35;
      ctx.strokeStyle = `rgba(170, 255, 198, ${glow})`;
      ctx.lineWidth = 3;
      ctx.shadowColor = "#7cffc2";
      ctx.shadowBlur = 18;
    } else if (won) {
      ctx.strokeStyle = "rgba(255, 220, 128, 0.85)";
      ctx.lineWidth = 2.4;
      ctx.shadowColor = POS_COLOR;
      ctx.shadowBlur = 16;
    } else if (tile.locked) {
      ctx.strokeStyle = "#e0a458";
      ctx.lineWidth = 2.4;
      ctx.shadowColor = "rgba(224,164,88,0.45)";
      ctx.shadowBlur = 8;
    } else if (isHovered) {
      ctx.strokeStyle = "rgba(255, 214, 130, 0.9)";
      ctx.lineWidth = 2.2;
    } else {
      ctx.strokeStyle = "rgba(224, 164, 96, 0.34)";
      ctx.lineWidth = 1.4;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Rotate glyph arms by delta between target & display angle so poles match exact state
    const angleOffset = tile.displayAngle - tile.targetAngle;
    ctx.save();
    ctx.rotate(angleOffset);

    // Subtle geometric quadrupole diamond etched in the center
    const coreR = inner * 0.22;
    ctx.strokeStyle = tile.locked ? "rgba(196, 138, 71, 0.38)" : "rgba(160, 195, 255, 0.24)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -coreR);
    ctx.lineTo(coreR, 0);
    ctx.lineTo(0, coreR);
    ctx.lineTo(-coreR, 0);
    ctx.closePath();
    ctx.stroke();

    // Inner core gem
    ctx.fillStyle = tile.locked ? LOCK_FRAME : (won ? "#7cffc2" : "#7c9cff");
    ctx.globalAlpha = tile.locked ? 0.85 : 0.65;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(3, tileSize * 0.045), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 4 orthogonal arms: N, E, S, W
    const armDist = inner * 0.36;
    const poleR = Math.max(7, tileSize * 0.115);
    const dirs = [
      [0, -1], // North
      [1, 0],  // East
      [0, 1],  // South
      [-1, 0]  // West
    ];

    for (let i = 0; i < 4; i++) {
      const [dx, dy] = dirs[i];
      const pol = tile.poles[i];
      const px = dx * armDist;
      const py = dy * armDist;

      // Arm strut
      ctx.strokeStyle = pol > 0 ? "rgba(255, 184, 77, 0.65)" : "rgba(56, 232, 255, 0.65)";
      ctx.lineWidth = Math.max(2, tileSize * 0.035);
      ctx.beginPath();
      ctx.moveTo(dx * coreR * 0.55, dy * coreR * 0.55);
      ctx.lineTo(px, py);
      ctx.stroke();

      drawPoleSymbol(ctx, pol, px, py, poleR);
    }

    ctx.restore();

    // Locked corner rivets
    if (tile.locked) {
      const rivet = half - pad - Math.max(7, tileSize * 0.08);
      ctx.fillStyle = LOCK_FRAME;
      for (const [rx, ry] of [[-rivet, -rivet], [rivet, -rivet], [rivet, rivet], [-rivet, rivet]]) {
        ctx.beginPath();
        ctx.arc(rx, ry, Math.max(2, tileSize * 0.024), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  return {
    drawTile,
    POS_COLOR,
    NEG_COLOR
  };
})();
