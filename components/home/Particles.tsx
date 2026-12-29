"use client";

import { useTheme } from "next-themes";
import * as React from "react";
import { usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

interface ParticlesProps {
  className?: string;
  staticity?: number;
  ease?: number;
}

interface Circle {
  x: number;
  y: number;
  translateX: number;
  translateY: number;
  size: number;
  alpha: number;
  targetAlpha: number;
  dx: number;
  dy: number;
  magnetism: number;
}

/**
 * Interactive background quantum-dust particle canvas mirrored from 3d-portfolio,
 * adapting particle color to light/dark themes and pausing when hidden or reduced-motion.
 */
export function Particles({
  className = "",
  staticity = 50,
  ease = 50,
}: ParticlesProps) {
  const { disableDecorative, isMobile, maxDpr, ready } = usePerfProfile();
  const { resolvedTheme } = useTheme();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const isDarkRef = React.useRef(true);

  React.useEffect(() => {
    isDarkRef.current = resolvedTheme ? resolvedTheme === "dark" : true;
  }, [resolvedTheme]);

  React.useEffect(() => {
    if (!ready || disableDecorative) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const quantity = isMobile ? 28 : 55;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const mouse = { x: 0, y: 0 };
    const size = { w: container.offsetWidth, h: container.offsetHeight };
    let circles: Circle[] = [];
    let rafId = 0;
    let paused = document.hidden;

    const createCircle = (): Circle => ({
      x: Math.floor(Math.random() * size.w),
      y: Math.floor(Math.random() * size.h),
      translateX: 0,
      translateY: 0,
      size: Math.floor(Math.random() * 2) + 1.2,
      alpha: 0,
      targetAlpha: Number((Math.random() * 0.55 + 0.15).toFixed(2)),
      dx: (Math.random() - 0.5) * 0.15,
      dy: (Math.random() - 0.5) * 0.15,
      magnetism: 0.1 + Math.random() * 3.5,
    });

    const resize = () => {
      size.w = container.offsetWidth || window.innerWidth;
      size.h = container.offsetHeight || window.innerHeight;
      canvas.width = Math.floor(size.w * dpr);
      canvas.height = Math.floor(size.h * dpr);
      canvas.style.width = `${size.w}px`;
      canvas.style.height = `${size.h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      circles = Array.from({ length: quantity }, createCircle);
    };

    const drawCircle = (c: Circle, update = false) => {
      ctx.save();
      ctx.translate(c.translateX, c.translateY);
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.size, 0, 2 * Math.PI);
      ctx.fillStyle = isDarkRef.current
        ? `rgba(186, 214, 255, ${c.alpha})`
        : `rgba(15, 23, 42, ${c.alpha * 0.55})`;
      ctx.fill();
      ctx.restore();

      if (!update) circles.push(c);
    };

    const remap = (v: number, s1: number, e1: number, s2: number, e2: number) => {
      const val = ((v - s1) * (e2 - s2)) / (e1 - s1) + s2;
      return val > 0 ? val : 0;
    };

    const tick = () => {
      if (paused) return;
      ctx.clearRect(0, 0, size.w, size.h);

      for (let i = circles.length - 1; i >= 0; i--) {
        const c = circles[i];
        const edge = [
          c.x + c.translateX - c.size,
          size.w - c.x - c.translateX - c.size,
          c.y + c.translateY - c.size,
          size.h - c.y - c.translateY - c.size,
        ];
        const closest = Math.min(...edge);
        const remapped = Number(remap(closest, 0, 20, 0, 1).toFixed(2));
        if (remapped > 1) {
          c.alpha = Math.min(c.targetAlpha, c.alpha + 0.02);
        } else {
          c.alpha = c.targetAlpha * remapped;
        }

        c.x += c.dx;
        c.y += c.dy;
        c.translateX +=
          (mouse.x / (staticity / c.magnetism) - c.translateX) / ease;
        c.translateY +=
          (mouse.y / (staticity / c.magnetism) - c.translateY) / ease;

        if (
          c.x < -c.size ||
          c.x > size.w + c.size ||
          c.y < -c.size ||
          c.y > size.h + c.size
        ) {
          circles[i] = createCircle();
          drawCircle(circles[i], true);
        } else {
          drawCircle(c, true);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - size.w / 2;
      const y = e.clientY - rect.top - size.h / 2;
      if (x < size.w / 2 && x > -size.w / 2 && y < size.h / 2 && y > -size.h / 2) {
        mouse.x = x;
        mouse.y = y;
      }
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.cancelAnimationFrame(rafId);
      }
    };

    resize();
    if (!paused) {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ready, disableDecorative, isMobile, maxDpr, staticity, ease]);

  if (!ready || disableDecorative) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        "fixed inset-0 -z-10 pointer-events-none select-none",
        className,
      )}
    >
      <canvas ref={canvasRef} />
    </div>
  );
}
