import { useEffect, useRef } from "react";

const COLOR = "34, 197, 94";
const LINK_DISTANCE = 140;
const FRAME_MS = 1000 / 30;

function createParticle(width, height) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    radius: Math.random() * 1.5 + 0.5,
    opacity: Math.random() * 0.5 + 0.2,
    pulse: Math.random() * Math.PI * 2,
  };
}

// Render the glow once, instead of allocating radial gradients every frame.
function makeGlowSprite() {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const ctx = sprite.getContext("2d");
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, `rgba(${COLOR}, 1)`);
  gradient.addColorStop(0.3, `rgba(${COLOR}, 0.65)`);
  gradient.addColorStop(1, `rgba(${COLOR}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);
  return sprite;
}

export function ParticleConstellation({ pointer }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const sprite = makeGlowSprite();
    if (!ctx || !sprite) return;

    let particles = [];
    let frame = 0;
    let lastTime = 0;
    let phase = 0;
    let resizeFrame = 0;
    let scrollIdleTimer = 0;
    let scrolling = false;
    let width = 0;
    let height = 0;
    const modestDevice =
      (navigator.hardwareConcurrency || 8) <= 4 ||
      (navigator.deviceMemory || 8) <= 4;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      // A CSS-pixel canvas is enough for decorative particles; avoid 4x pixel work on Retina.
      canvas.width = width;
      canvas.height = height;
      const count = Math.max(20, Math.min(modestDevice ? 36 : 60,
        Math.round((width * height) / 24000)));
      particles = Array.from({ length: count }, () => createParticle(width, height));
    }

    function scheduleResize() {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        resize();
      });
    }

    function draw(now) {
      if (document.hidden || scrolling) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(draw);
      if (lastTime && now - lastTime < FRAME_MS - 2) return;
      const step = lastTime ? Math.min((now - lastTime) / (1000 / 60), 3) : 1;
      lastTime = now;
      phase += step * 0.012;
      ctx.clearRect(0, 0, width, height);

      const mouse = pointer.current;
      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (mouse.active && d2 > 0 && d2 < 200 * 200) {
          const dist = Math.sqrt(d2);
          const force = dist < 120
            ? ((120 - dist) / 120) * 0.08
            : -((200 - dist) / 200) * 0.012;
          p.vx += (dx / dist) * force * step;
          p.vy += (dy / dist) * force * step;
        }
        const speed2 = p.vx * p.vx + p.vy * p.vy;
        if (speed2 > 1.96) {
          const cap = 1.4 / Math.sqrt(speed2);
          p.vx *= cap;
          p.vy *= cap;
        }
        p.vx *= Math.pow(0.995, step);
        p.vy *= Math.pow(0.995, step);
        p.x = (p.x + p.vx * step + width) % width;
        p.y = (p.y + p.vy * step + height) % height;
      }

      // Bucket line opacity and draw each bucket as a single path. One pair check
      // per pair, at most three strokes instead of a stroke for every connection.
      const buckets = [new Path2D(), new Path2D(), new Path2D()];
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK_DISTANCE * LINK_DISTANCE) {
            const strength = 1 - Math.sqrt(d2) / LINK_DISTANCE;
            const path = buckets[Math.min(2, Math.floor(strength * 3))];
            path.moveTo(a.x, a.y);
            path.lineTo(b.x, b.y);
          }
        }
      }
      ctx.lineWidth = 0.6;
      for (let i = 0; i < buckets.length; i++) {
        ctx.strokeStyle = `rgba(${COLOR}, ${[0.045, 0.1, 0.16][i]})`;
        ctx.stroke(buckets[i]);
      }
      for (const p of particles) {
        const alpha = p.opacity * (Math.sin(phase + p.pulse) * 0.15 + 0.85);
        const diameter = p.radius * 6;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, p.x - diameter / 2, p.y - diameter / 2, diameter, diameter);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${COLOR})`;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      } else if (!frame && !scrolling) {
        lastTime = 0;
        frame = requestAnimationFrame(draw);
      }
    }

    // Scrolling content takes priority over ambient motion. Keep the last
    // constellation frame in place and resume when the visitor stops scrolling.
    function onScroll() {
      scrolling = true;
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      clearTimeout(scrollIdleTimer);
      scrollIdleTimer = window.setTimeout(() => {
        scrolling = false;
        onVisibility();
      }, 140);
    }

    resize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(resizeFrame);
      clearTimeout(scrollIdleTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pointer]);

  return <canvas ref={canvasRef} aria-hidden="true"
    className="fixed inset-0 pointer-events-none z-0 w-full h-full"
    style={{ opacity: 0.85 }} />;
}
