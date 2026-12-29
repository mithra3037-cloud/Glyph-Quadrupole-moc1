/**
 * Core puzzle engine for Glyph Quadrupole.
 * Tracks board state, polarity bonds, clashes, undo history, hints, and victory.
 */
window.GlyphEngine = (function () {
  function rotatePoles(poles, dir) {
    // dir = +1 for clockwise (90 deg), -1 for counter-clockwise
    if (dir > 0) {
      return [poles[3], poles[0], poles[1], poles[2]];
    }
    return [poles[1], poles[2], poles[3], poles[0]];
  }

  function createEngine() {
    let level = null;
    let levelIndex = 0;
    let moves = 0;
    let history = [];
    let won = false;
    let hintTile = null;
    let edges = [];
    let bondCount = 0;
    let clashCount = 0;
    let totalEdges = 0;

    function recomputeEdges() {
      edges = [];
      bondCount = 0;
      clashCount = 0;
      const size = level.size;
      const tiles = level.tiles;

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const a = tiles[r][c];
          // Horizontal edge (East of a -> West of b)
          if (c + 1 < size) {
            const b = tiles[r][c + 1];
            const pA = a.poles[1];
            const pB = b.poles[3];
            const matched = pA + pB === 0;
            edges.push({ r1: r, c1: c, r2: r, c2: c + 1, pA, pB, matched, horizontal: true });
            if (matched) bondCount++;
            else clashCount++;
          }
          // Vertical edge (South of a -> North of b)
          if (r + 1 < size) {
            const b = tiles[r + 1][c];
            const pA = a.poles[2];
            const pB = b.poles[0];
            const matched = pA + pB === 0;
            edges.push({ r1: r, c1: c, r2: r + 1, c2: c, pA, pB, matched, horizontal: false });
            if (matched) bondCount++;
            else clashCount++;
          }
        }
      }

      totalEdges = edges.length;
      return { bondCount, clashCount, totalEdges };
    }

    function loadLevel(index) {
      levelIndex = Math.max(0, index);
      level = window.GlyphLevels.generate(levelIndex);
      moves = 0;
      history = [];
      won = false;
      hintTile = null;
      recomputeEdges();
      return level;
    }

    function rotateTile(row, col, dir = 1, recordHistory = true) {
      if (!level || won) return { changed: false };
      const tile = level.tiles[row] && level.tiles[row][col];
      if (!tile) return { changed: false };
      if (tile.locked) return { changed: false, locked: true };

      const prevBonds = bondCount;
      const prevClashes = clashCount;

      tile.poles = rotatePoles(tile.poles, dir);
      tile.targetAngle += (dir > 0 ? 1 : -1) * (Math.PI / 2);
      tile.turnsFromSolved = (tile.turnsFromSolved + (dir > 0 ? 1 : 3)) % 4;
      tile.pulse = 1;

      if (recordHistory) {
        history.push({ row, col, dir });
        moves++;
      }

      if (hintTile && hintTile.row === row && hintTile.col === col) {
        hintTile = null;
      }

      recomputeEdges();

      const becameWon = totalEdges > 0 && clashCount === 0;
      if (becameWon) {
        won = true;
      }

      return {
        changed: true,
        won: becameWon,
        bondedMore: bondCount > prevBonds,
        clashedMore: clashCount > prevClashes,
        tile
      };
    }

    function undo() {
      if (!level || history.length === 0 || won) return false;
      const last = history.pop();
      const tile = level.tiles[last.row][last.col];
      tile.poles = rotatePoles(tile.poles, -last.dir);
      tile.targetAngle -= (last.dir > 0 ? 1 : -1) * (Math.PI / 2);
      tile.turnsFromSolved = (tile.turnsFromSolved + (last.dir > 0 ? 3 : 1)) % 4;
      tile.pulse = 0.7;
      moves = Math.max(0, moves - 1);
      recomputeEdges();
      return true;
    }

    function requestHint() {
      if (!level || won) return null;
      const candidates = [];
      for (let r = 0; r < level.size; r++) {
        for (let c = 0; c < level.size; c++) {
          const t = level.tiles[r][c];
          if (!t.locked) {
            const matchesSolved =
              t.poles[0] === t.solvedPoles[0] &&
              t.poles[1] === t.solvedPoles[1] &&
              t.poles[2] === t.solvedPoles[2] &&
              t.poles[3] === t.solvedPoles[3];
            if (!matchesSolved) {
              candidates.push(t);
            }
          }
        }
      }
      if (candidates.length === 0) return null;
      hintTile = { row: candidates[0].row, col: candidates[0].col, timer: 2.8 };
      return hintTile;
    }

    function getStars() {
      if (!level) return 3;
      if (moves <= level.par) return 3;
      if (moves <= level.par + Math.max(2, Math.round(level.par * 0.4))) return 2;
      return 1;
    }

    return {
      loadLevel,
      rotateTile,
      undo,
      requestHint,
      getStars,
      getState() {
        return {
          level,
          levelIndex,
          moves,
          won,
          edges,
          bondCount,
          clashCount,
          totalEdges,
          hintTile,
          canUndo: history.length > 0
        };
      },
      tickAnimations(dt) {
        if (!level) return;
        const speed = Math.min(1, dt * 14);
        for (let r = 0; r < level.size; r++) {
          for (let c = 0; c < level.size; c++) {
            const t = level.tiles[r][c];
            t.displayAngle += (t.targetAngle - t.displayAngle) * speed;
            if (Math.abs(t.targetAngle - t.displayAngle) < 0.001) {
              t.displayAngle = t.targetAngle;
            }
            if (t.pulse > 0) {
              t.pulse = Math.max(0, t.pulse - dt * 2.5);
            }
          }
        }
        if (hintTile) {
          hintTile.timer -= dt;
          if (hintTile.timer <= 0) hintTile = null;
        }
      }
    };
  }

  return { createEngine };
})();
