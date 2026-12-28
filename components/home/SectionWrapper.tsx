"use client";

import { motion, useScroll, useTransform } from "motion/react";
import * as React from "react";
import { usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

interface SectionWrapperProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

/**
 * Scroll-linked opacity and subtle scale wrapper matching 3d-portfolio's SectionWrapper,
 * falling back to full-opacity static layout under reduced motion.
 */
export function SectionWrapper({
  children,
  className,
  ...props
}: SectionWrapperProps) {
  const { reducedMotion, ready } = usePerfProfile();
  const containerRef = React.useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.18, 0.82, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.18, 0.82, 1], [0.92, 1, 1, 0.92]);

  const disableEffect = !ready || reducedMotion;

  return (
    <section ref={containerRef} id={props.id} className="relative">
      <motion.div
        style={disableEffect ? { opacity: 1, scale: 1 } : { opacity, scale }}
        className={cn("relative", className)}
      >
        {children}
      </motion.div>
    </section>
  );
}
