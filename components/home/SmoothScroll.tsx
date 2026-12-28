"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, useLenis } from "lenis/react";
import * as React from "react";
import { usePerfProfile } from "@/lib/use-perf-profile";

gsap.registerPlugin(ScrollTrigger);

function LenisGsapBridge() {
  const lenis = useLenis(() => {
    ScrollTrigger.update();
  });

  React.useEffect(() => {
    if (!lenis) return;

    function update(time: number) {
      lenis?.raf(time * 1000);
    }

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, [lenis]);

  return null;
}

/**
 * Wraps the Home page in Lenis smooth scroll synchronized cleanly with GSAP
 * ScrollTrigger, automatically bypassing smooth interpolation on reduced motion.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const { reducedMotion } = usePerfProfile();

  if (reducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      autoRaf={false}
      options={{
        duration: 1.8,
        smoothWheel: true,
        prevent: (node) => Boolean(node.closest(".modall, [data-lenis-prevent]")),
      }}
    >
      <LenisGsapBridge />
      {children}
    </ReactLenis>
  );
}
