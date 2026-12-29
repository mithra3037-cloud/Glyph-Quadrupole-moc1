/**
 * Main 2D Canvas renderer for Glyph Quadrupole.
 * Handles responsive DPI sizing, board layout, harmonic flux beams, repulsion arcs, and hit-testing.
 */
window.GlyphRenderer = (function () {
  function createRenderer(canvas, particles) {
    const ctx = canvas.getContext("2d");
    let width = 800;
    let height = 600;
    let dpr = 1;
    let boardRect = { x: 0, y: 0, size: 400, tileSize: 100, gridSize: 4 };

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, rect.width);
      height = Math.max(300, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function computeBoardLayout(gridSize) {
      const marginTop = 20;
      const marginBottom = 56;
      const availW = width - 48;
      const availH = height - marginTop - marginBottom;
      const size = Math.max(180, Math.min(availW, availH, 620));
      const x = (width - size) / 2;
      const y = marginTop + (availH - size) / 2;
      boardRect = {
        x,
        y,
        size,
        gridSize,
        tileSize: size / gridSize
      };
      return boardRect;
    }

    function getTileCenter(r, c) {
      return {
        x: boardRect.x + (c + 0.5) * boardRect.tileSize,
        y: boardRect.y + (r + 0.5) * boardRect.tileSize
      };
    }

    function hitTest(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (
        x < boardRect.x ||
        y < boardRect.y ||
        x >= boardRect.x + boardRect.size ||
        y >= boardRect.y + boardRect.size
      ) {
        return null;
      }
      const col = Math.floor((x - boardRect.x) / boardRect.tileSize);
      const row = Math.floor((y - boardRect.y) / boardRect.tileSize);
      if (row < 0 || col < 0 || row >= boardRect.gridSize || col >= boardRect.gridSize) {
        return null;
      }
      return { row, col };
    }

    function drawEdges(edges, time) {
      for (const edge of edges) {
        const a = getTileCenter(edge.r1, edge.c1);
        const b = getTileCenter(edge.r2, edge.c2);
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;

        ctx.save();
        if (edge.matched) {
          // Harmonic bond beam
          const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          const cA = edge.pA > 0 ? window.GlyphArt.POS_COLOR : window.GlyphArt.NEG_COLOR;
          const cB = edge.pB > 0 ? window.GlyphArt.POS_COLOR : window.GlyphArt.NEG_COLOR;
          grad.addColorStop(0, cA);
          grad.addColorStop(1, cB);

          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(4, boardRect.tileSize * 0.055);
          ctx.globalAlpha = 0.72 + Math.sin(time * 4 + edge.r1 + edge.c1) * 0.16;
          ctx.shadowColor = "#38e8ff";
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          // Traveling spark dot
          const t = (Math.sin(time * 3 + edge.r1 * 1.7 + edge.c1 * 1.1) + 1) / 2;
          const sx = a.x + (b.x - a.x) * t;
          const sy = a.y + (b.y - a.y) * t;
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(2, boardRect.tileSize * 0.028), 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Repulsion clash indicator at the border between tiles
          const pulse = 0.45 + Math.sin(time * 10 + edge.r1 + edge.c1) * 0.35;
          ctx.strokeStyle = `rgba(255, 77, 121, ${pulse})`;
          ctx.lineWidth = 2.4;
          ctx.shadowColor = "#ff4d79";
          ctx.shadowBlur = 10;

          const span = Math.max(8, boardRect.tileSize * 0.12);
          ctx.beginPath();
          if (edge.horizontal) {
            ctx.moveTo(mx - span * 0.45, my - span);
            ctx.lineTo(mx + span * 0.45, my + span);
            ctx.moveTo(mx + span * 0.45, my - span);
            ctx.lineTo(mx - span * 0.45, my + span);
          } else {
            ctx.moveTo(mx - span, my - span * 0.45);
            ctx.lineTo(mx + span, my + span * 0.45);
            ctx.moveTo(mx + span, my - span * 0.45);
            ctx.lineTo(mx - span, my + span * 0.45);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function render(state, hovered, time) {
      ctx.clearRect(0, 0, width, height);

      // Ancient sandstone monolith courtyard backdrop
      if (window.GlyphEnvironment) {
        window.GlyphEnvironment.drawBackdrop(ctx, width, height, time, state.levelIndex || 0);
      }

      // Ambient golden dust motes drifting across sunbeams
      particles.drawMotes(ctx, width, height);

      const level = state.level;
      if (!level) return;

      computeBoardLayout(level.size);

      // Carved sandstone courtyard plinth, 4 obelisk poles, & corner braziers
      if (window.GlyphEnvironment) {
        window.GlyphEnvironment.drawCourtyardFrame(ctx, boardRect, time, state);
        window.GlyphEnvironment.drawEnergyTubeAndNodes(ctx, boardRect, state, time);
      }

      // Draw harmonic beams behind tiles for clean layering
      drawEdges(state.edges, time);

      // Draw each quadrupole tile
      for (let r = 0; r < level.size; r++) {
        for (let c = 0; c < level.size; c++) {
          const tile = level.tiles[r][c];
          const center = getTileCenter(r, c);
          const isHovered = !!(hovered && hovered.row === r && hovered.col === c && !state.won);
          const isHint = !!(state.hintTile && state.hintTile.row === r && state.hintTile.col === c);
          window.GlyphArt.drawTile(ctx, tile, center.x, center.y, boardRect.tileSize, {
            isHovered,
            isHint,
            time,
            won: state.won
          });

          // Draw cracking & warning animation for unstable sandstone tiles
          const ut = state.unstableTiles && state.unstableTiles.get(`${r},${c}`);
          if (ut && !ut.crumbled) {
            const danger = 1 - ut.timer / ut.maxTimer;
            const shake = Math.sin(time * 42) * danger * 3;
            ctx.save();
            ctx.translate(center.x + shake, center.y);
            ctx.strokeStyle = danger > 0.55 ? `rgba(255, 77, 100, ${0.5 + danger * 0.45})` : `rgba(255, 198, 108, ${0.4 + danger * 0.4})`;
            ctx.lineWidth = 2;
            const cr = boardRect.tileSize * 0.34;
            ctx.beginPath();
            ctx.moveTo(-cr * 0.6, -cr * 0.5);
            ctx.lineTo(0, -cr * 0.1);
            ctx.lineTo(cr * 0.5, -cr * 0.6);
            ctx.moveTo(0, -cr * 0.1);
            ctx.lineTo(cr * 0.4, cr * 0.55);
            ctx.moveTo(0, -cr * 0.1);
            ctx.lineTo(-cr * 0.45, cr * 0.45);
            ctx.stroke();
            ctx.restore();
          } else if (ut && ut.crumbled) {
            ctx.save();
            ctx.fillStyle = "rgba(22, 10, 5, 0.72)";
            ctx.fillRect(center.x - boardRect.tileSize * 0.42, center.y - boardRect.tileSize * 0.42, boardRect.tileSize * 0.84, boardRect.tileSize * 0.84);
            ctx.restore();
          }
        }
      }

      // Draw burst particles on top
      particles.drawParticles(ctx);
    }

    return {
      resize,
      render,
      hitTest,
      getTileCenter
    };
  }

  return { createRenderer };
})();
