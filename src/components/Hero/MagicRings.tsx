import { useEffect, useRef } from 'react';

interface MagicRingsProps {
  className?: string;
  ringCount?: number;
  speed?: number;
  baseColor?: string;
  accentColor?: string;
  maxOpacity?: number;
}

interface ClickPulse {
  progress: number;
  x: number;
  y: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function MagicRings({
  className = '',
  ringCount = 5,
  speed = 0.24,
  baseColor = '#4B3626',
  accentColor = '#B89B72',
  maxOpacity = 0.28,
}: MagicRingsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const [r1, g1, b1] = hexToRgb(baseColor);
    const [r2, g2, b2] = hexToRgb(accentColor);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, active: false };
    const pulses: ClickPulse[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    const parentEl = canvas.parentElement;
    const onPointerMove = (e: PointerEvent) => {
      if (!parentEl) return;
      const rect = parentEl.getBoundingClientRect();
      pointer.targetX = (e.clientX - rect.left) / rect.width - 0.5;
      pointer.targetY = (e.clientY - rect.top) / rect.height - 0.5;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!parentEl) return;
      const rect = parentEl.getBoundingClientRect();
      pulses.push({
        progress: 0,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    };

    parentEl?.addEventListener('pointermove', onPointerMove, { passive: true });
    parentEl?.addEventListener('pointerleave', onPointerLeave, { passive: true });
    parentEl?.addEventListener('pointerdown', onPointerDown, { passive: true });

    const startTime = performance.now();

    const drawLateralArc = (
      ox: number,
      oy: number,
      radius: number,
      startAngle: number,
      endAngle: number,
      r: number,
      g: number,
      b: number,
      alpha: number,
      lineWidth: number,
    ) => {
      const spreadY = Math.max(1, Math.sin(Math.abs(endAngle - startAngle) / 2) * radius);
      const grad = ctx.createLinearGradient(ox, oy - spreadY, ox, oy + spreadY);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
      grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`);
      grad.addColorStop(0.72, `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.beginPath();
      ctx.arc(ox, oy, radius, startAngle, endAngle);
      ctx.strokeStyle = grad;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
    };

    const draw = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      const cx = width * 0.5;
      const cy = height * 0.52;
      const earOffsetX = Math.min(width * 0.11, 105);
      const maxRadius = Math.min(width * 0.38, height * 0.52, 380);
      const minRadius = Math.max(36, maxRadius * 0.18);
      const spread = 0.62;

      for (let i = 0; i < ringCount; i++) {
        const phase = ((elapsed * speed + i / ringCount) % 1 + 1) % 1;
        const eased = 1 - Math.pow(1 - phase, 1.75);
        const radius = minRadius + (maxRadius - minRadius) * eased;

        const fadeIn = Math.min(phase * 3.5, 1);
        const fadeOut = Math.pow(1 - phase, 1.35);
        const hoverBoost = pointer.active ? 1.15 : 1;
        const alpha = maxOpacity * fadeIn * fadeOut * hoverBoost;

        const driftX = pointer.x * (22 * (1 - phase * 0.5));
        const driftY = pointer.y * (16 * (1 - phase * 0.5));

        const r = Math.round(r1 + (r2 - r1) * phase);
        const g = Math.round(g1 + (g2 - g1) * phase);
        const b = Math.round(b1 + (b2 - b1) * phase);
        const lineWidth = 1.4 + (1 - phase) * 1.1;

        drawLateralArc(
          cx - earOffsetX + driftX,
          cy + driftY,
          radius,
          Math.PI - spread,
          Math.PI + spread,
          r,
          g,
          b,
          alpha,
          lineWidth,
        );

        drawLateralArc(
          cx + earOffsetX + driftX,
          cy + driftY,
          radius,
          -spread,
          spread,
          r,
          g,
          b,
          alpha,
          lineWidth,
        );
      }

      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.progress += 0.02;
        if (p.progress >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const pr = 18 + p.progress * (maxRadius * 0.55);
        const pa = 0.22 * Math.pow(1 - p.progress, 1.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${r2}, ${g2}, ${b2}, ${pa.toFixed(4)})`;
        ctx.lineWidth = 1.5 * (1 - p.progress) + 0.5;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      parentEl?.removeEventListener('pointermove', onPointerMove);
      parentEl?.removeEventListener('pointerleave', onPointerLeave);
      parentEl?.removeEventListener('pointerdown', onPointerDown);
    };
  }, [ringCount, speed, baseColor, accentColor, maxOpacity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
