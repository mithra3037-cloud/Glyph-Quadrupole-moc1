/**
 * Lightweight particle system for Glyph Quadrupole:
 * ambient dust motes, rotation sparks, and victory burst.
 */
window.GlyphParticles = (function () {
  function createSystem() {
    const particles = [];
    const motes = [];

    function initMotes(count = 48) {
      motes.length = 0;
      for (let i = 0; i < count; i++) {
        motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: -0.014 - Math.random() * 0.018,
          vy: -0.004 + Math.random() * 0.009,
          r: 0.9 + Math.random() * 2.4,
          alpha: 0.16 + Math.random() * 0.4,
          hue: Math.random() < 0.72 ? 38 : 26,
          phase: Math.random() * Math.PI * 2,
          driftAmp: 0.003 + Math.random() * 0.005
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
      const now = performance.now() / 1000;
      ctx.save();
      for (const m of motes) {
        const pulse = 0.7 + 0.3 * Math.sin(now * 1.8 + m.phase);
        const mx = m.x * width;
        const my = (m.y + Math.sin(now * 1.1 + m.phase) * m.driftAmp) * height;
        ctx.fillStyle = `hsla(${m.hue}, 92%, 74%, ${m.alpha * pulse})`;
        ctx.shadowColor = `hsla(${m.hue}, 95%, 68%, 0.45)`;
        ctx.shadowBlur = m.r * 3;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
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
