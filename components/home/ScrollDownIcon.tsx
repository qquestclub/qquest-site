"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { usePerfProfile } from "@/lib/use-perf-profile";

/** Bottom-center mouse/scroll cue matching 3d-portfolio that fades away once scrolling begins. */
export function ScrollDownIcon() {
  const { reducedMotion } = usePerfProfile();
  const [show, setShow] = React.useState(true);

  React.useEffect(() => {
    const onScroll = () => {
      setShow(window.scrollY <= 10);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = () => {
    const target = document.getElementById("quantum-stack");
    target?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={handleClick}
          aria-label="Scroll down to Quantum Stack"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.76, 0, 0.24, 1] }}
          className="cursor-can-hover flex h-10 w-6 items-start justify-center rounded-full border-2 border-foreground/75 p-1 transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <motion.span
            aria-hidden="true"
            animate={
              reducedMotion
                ? undefined
                : {
                    y: [0, 12, 0],
                  }
            }
            transition={
              reducedMotion
                ? undefined
                : {
                    duration: 1.5,
                    ease: "easeInOut",
                    repeat: Infinity,
                    repeatType: "loop",
                  }
            }
            className="h-2 w-1 rounded-full bg-foreground/85"
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
