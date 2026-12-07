'use client';

import { useEffect, useRef } from 'react';

// Gentle seasonal snowfall overlay (Dec 2026 flair — remove in January).
// Canvas is pointer-events:none, pauses when the tab is hidden, and
// renders nothing at all for visitors who prefer reduced motion.

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  swaySpeed: number;
  opacity: number;
};

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes: Flake[] = [];
    let raf = 0;
    let running = true;

    const seed = () => {
      const count = Math.min(90, Math.max(30, Math.floor(width / 16)));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.8 + Math.random() * 1.9,
        speed: 0.35 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: 0.4 + Math.random() * 0.8,
        opacity: 0.35 + Math.random() * 0.45,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      seed();
    };

    const tick = (t: number) => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speed;
        f.x += Math.sin(t / 1600 * f.swaySpeed + f.phase) * 0.35;
        if (f.y > height + 4) {
          f.y = -4;
          f.x = Math.random() * width;
        }
        if (f.x > width + 4) f.x = -4;
        if (f.x < -4) f.x = width + 4;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.opacity})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="snowCanvas" aria-hidden="true" />;
}
