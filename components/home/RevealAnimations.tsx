"use client";

import { motion, useAnimation, useInView } from "motion/react";
import * as React from "react";
import { usePreloader } from "@/components/home/Preloader";
import { usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

interface BlurInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  /** Play as soon as the preloader lifts rather than waiting for intersection. */
  immediate?: boolean;
}

/** Blur-to-sharp entrance animation matching 3d-portfolio hero typography reveals. */
export function BlurIn({
  children,
  className,
  delay = 0,
  duration = 0.85,
  immediate = true,
}: BlurInProps) {
  const { reducedMotion, ready } = usePerfProfile();
  const { isLoading } = usePreloader();

  if (ready && reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const canReveal = immediate ? ready && !isLoading : undefined;

  return (
    <motion.div
      initial={{ filter: "blur(16px)", opacity: 0 }}
      {...(immediate
        ? {
            animate: canReveal
              ? { filter: "blur(0px)", opacity: 1 }
              : { filter: "blur(16px)", opacity: 0 },
          }
        : {
            whileInView: { filter: "blur(0px)", opacity: 1 },
            viewport: { once: true, amount: 0.2 },
          })}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

interface BoxRevealProps {
  children: React.ReactNode;
  width?: "fit-content" | "100%";
  boxColor?: string;
  duration?: number;
  delay?: number;
  once?: boolean;
  /** Trigger when preloader lifts instead of intersection (best for above-the-fold Hero). */
  immediate?: boolean;
  className?: string;
}

/** Signature sliding-curtain wipe reveal used on section headings and primary CTAs. */
export function BoxReveal({
  children,
  width = "fit-content",
  boxColor = "var(--brand-accent)",
  duration = 0.5,
  delay = 0,
  once = true,
  immediate = false,
  className,
}: BoxRevealProps) {
  const { reducedMotion, ready } = usePerfProfile();
  const { isLoading } = usePreloader();
  const mainControls = useAnimation();
  const slideControls = useAnimation();
  const ref = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once });

  React.useEffect(() => {
    if (!ready || reducedMotion) return;
    const shouldShow = immediate ? !isLoading : isInView;
    if (shouldShow) {
      slideControls.start("visible");
      mainControls.start("visible");
    } else if (!once) {
      slideControls.start("hidden");
      mainControls.start("hidden");
    }
  }, [
    isInView,
    immediate,
    isLoading,
    mainControls,
    slideControls,
    once,
    reducedMotion,
    ready,
  ]);

  if (ready && reducedMotion) {
    return (
      <div
        className={cn("relative", className)}
        style={{ width }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      style={{ position: "relative", width, overflow: "hidden" }}
      className={className}
    >
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 75 },
          visible: { opacity: 1, y: 0 },
        }}
        initial={immediate ? "visible" : "hidden"}
        animate={mainControls}
        transition={{ duration, delay: 0.25 + delay }}
      >
        {children}
      </motion.div>

      <motion.div
        aria-hidden="true"
        variants={{
          hidden: { x: "0%" },
          visible: { x: "105%" },
        }}
        initial="hidden"
        animate={slideControls}
        transition={{ duration, ease: "easeIn", delay }}
        style={{
          position: "absolute",
          top: 4,
          bottom: 4,
          left: 0,
          width: "100%",
          zIndex: 20,
          background: boxColor,
        }}
      />
    </div>
  );
}

interface RevealAnimationProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}

/** Subtle upward scroll reveal for stacked cards and list entries. */
export function RevealAnimation({
  children,
  delay = 0,
  duration = 0.55,
  className,
}: RevealAnimationProps) {
  const { reducedMotion } = usePerfProfile();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
