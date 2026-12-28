"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

export function ReadingProgress({ className }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const { reducedMotion } = usePerfProfile();

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed top-0 left-0 right-0 z-50 h-0.5 sm:h-1 origin-left bg-brand-accent",
        className,
      )}
      style={{ scaleX: reducedMotion ? scrollYProgress : smoothProgress }}
    />
  );
}
