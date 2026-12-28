"use client";

import gsap from "gsap";
import * as React from "react";
import { usePerfProfile } from "@/lib/use-perf-profile";

const CURSOR_DIAMETER = 50;

function subscribeCoarsePointer(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(pointer: coarse)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getCoarsePointerSnapshot() {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window
  );
}

function getCoarsePointerServerSnapshot() {
  return true;
}

/**
 * Elastic desktop cursor with jelly velocity-squash & snap-to-interactive hover ring,
 * copied in behavior from 3d-portfolio and disabled on mobile, touch, or reduced-motion.
 */
export function ElasticCursor() {
  const { isMobile, disableDecorative, ready } = usePerfProfile();
  const isTouch = React.useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarsePointerSnapshot,
    getCoarsePointerServerSnapshot,
  );
  const [cursorMoved, setCursorMoved] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);

  const jellyRef = React.useRef<HTMLDivElement>(null);
  const posRef = React.useRef({ x: 0, y: 0 });
  const velRef = React.useRef({ x: 0, y: 0 });
  const hoveredRectRef = React.useRef<DOMRect | null>(null);

  React.useEffect(() => {
    if (!ready || isMobile || disableDecorative || isTouch) return;
    const el = jellyRef.current;
    if (!el) return;

    const setX = gsap.quickSetter(el, "x", "px");
    const setY = gsap.quickSetter(el, "y", "px");
    const setRotation = gsap.quickSetter(el, "rotate", "deg");
    const setScaleX = gsap.quickSetter(el, "scaleX");
    const setScaleY = gsap.quickSetter(el, "scaleY");
    const setWidth = gsap.quickSetter(el, "width", "px");
    const setHeight = gsap.quickSetter(el, "height", "px");
    const setOpacity = gsap.quickSetter(el, "opacity");

    const loop = () => {
      const rotation =
        (Math.atan2(velRef.current.y, velRef.current.x) * 180) / Math.PI;
      const distance = Math.sqrt(
        velRef.current.x ** 2 + velRef.current.y ** 2,
      );
      const squeeze = Math.min(distance / 735, 0.35);

      if (hoveredRectRef.current) {
        const rect = hoveredRectRef.current;
        setX(rect.left + rect.width / 2);
        setY(rect.top + rect.height / 2);
        setWidth(rect.width * 1.15);
        setHeight(rect.height * 1.15);
        setRotation(0);
        setScaleX(1);
        setScaleY(1);
      } else {
        setX(posRef.current.x);
        setY(posRef.current.y);
        setWidth(CURSOR_DIAMETER);
        setHeight(CURSOR_DIAMETER);
        setRotation(rotation);
        setScaleX(1 + squeeze);
        setScaleY(1 - squeeze);
      }
    };

    gsap.ticker.add(loop);

    const onMouseMove = (e: MouseEvent) => {
      setCursorMoved(true);
      const hoverTarget = (e.target as HTMLElement | null)?.closest(
        ".cursor-can-hover",
      ) as HTMLElement | null;

      if (hoverTarget) {
        const rect = hoverTarget.getBoundingClientRect();
        hoveredRectRef.current = rect;
        setHovered(true);
        setOpacity(0.85);
      } else {
        hoveredRectRef.current = null;
        setHovered(false);
        setOpacity(1);
      }

      gsap.to(posRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.75,
        ease: "expo.out",
        onUpdate: () => {
          velRef.current.x = (e.clientX - posRef.current.x) * 1.2;
          velRef.current.y = (e.clientY - posRef.current.y) * 1.2;
        },
      });
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => {
      gsap.ticker.remove(loop);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [ready, isMobile, disableDecorative, isTouch]);

  if (!ready || isMobile || disableDecorative || isTouch) {
    return null;
  }

  return (
    <>
      <div
        ref={jellyRef}
        aria-hidden="true"
        style={{
          width: CURSOR_DIAMETER,
          height: CURSOR_DIAMETER,
          opacity: cursorMoved ? 1 : 0,
          backdropFilter: hovered ? "invert(100%)" : undefined,
        }}
        className="pointer-events-none fixed top-0 left-0 z-[998] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground/75 transition-[border-radius,opacity] duration-300 will-change-transform"
      />
    </>
  );
}
