import {useEffect, useRef} from 'react';

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  opacity: number;
}

export function SoftSnowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Soft, noticeable snowfall without crowding: ~40 flakes on mobile, ~80 on desktop
    const flakeCount = Math.max(40, Math.min(82, Math.round((width * height) / 14500)));
    const flakes: Flake[] = Array.from({length: flakeCount}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.5 + Math.random() * 2.4,
      speedY: 0.42 + Math.random() * 0.55,
      swayAmp: 0.28 + Math.random() * 0.5,
      swaySpeed: 0.008 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.55 + Math.random() * 0.35,
    }));

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        if (animate) {
          flake.phase += flake.swaySpeed;
          flake.y += flake.speedY;
          flake.x += Math.sin(flake.phase) * flake.swayAmp;

          if (flake.y - flake.radius > height) {
            flake.y = -flake.radius * 2;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + flake.radius) {
            flake.x = -flake.radius;
          } else if (flake.x < -flake.radius) {
            flake.x = width + flake.radius;
          }
        }

        // Soft winter slate outer halo so white flakes remain gently visible on warm cream paper
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius + 0.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(170, 184, 196, ${flake.opacity * 0.36})`;
        ctx.fill();

        // Crisp pearlescent snow core
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity * 0.92})`;
        ctx.fill();
      }
    };

    if (prefersReducedMotion) {
      drawFrame(false);
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    const tick = () => {
      drawFrame(true);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}
