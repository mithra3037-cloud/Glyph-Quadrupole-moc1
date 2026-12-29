/**
 * Lightweight particle system for Glyph Quadrupole:
 * ambient dust motes, rotation sparks, and victory burst.
 */
window.GlyphParticles = (function () {
  function createSystem() {
    const particles = [];
    const motes = [];

    function initMotes(count = 36) {
      motes.length = 0;
      for (let i = 0; i < count; i++) {
        motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: -0.012 - Math.random() * 0.014,
          vy: -0.003 + Math.random() * 0.008,
          r: 1 + Math.random() * 2.2,
          alpha: 0.18 + Math.random() * 0.38,
          hue: Math.random() < 0.7 ? 38 : 26
        });
      }
    }

    function burst(x, y, color, count = 16, speed = 130) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
        const mag = speed * (0.4 + Math.random() * 0.8);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          r: 2 + Math.random() * 3.2,
          color
        });
      }
    }

    function update(dt) {
      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
    }

    function drawMotes(ctx, width, height) {
      for (const m of motes) {
        ctx.fillStyle = `hsla(${m.hue}, 90%, 70%, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawParticles(ctx) {
      for (const p of particles) {
        const a = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * a + 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    initMotes();

    return {
      burst,
      update,
      drawMotes,
      drawParticles
    };
  }

  return { createSystem };
})();
