"use client";

import gsap from "gsap";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { usePerfProfile } from "@/lib/use-perf-profile";

interface PreloaderContextType {
  isLoading: boolean;
  loadingPercent: number;
  bypassLoading: (immediate?: boolean) => void;
}

const PreloaderContext = React.createContext<PreloaderContextType>({
  isLoading: true,
  loadingPercent: 0,
  bypassLoading: () => {},
});

export function usePreloader() {
  return React.useContext(PreloaderContext);
}

const LOADING_TIME = 1.4;
const MIN_DISPLAY_MS = 1100;
const COMPLETE_HOLD_MS = 120;
const SAFETY_GUARD_MS = 3200;

/**
 * Coordinates the Home page curved SVG preloader reveal (mirrored from 3d-portfolio)
 * and exits cleanly once 3D loading finishes (after a brief minimum reveal) or
 * immediately when reduced motion / no-3D is active.
 */
export function Preloader({ children }: { children: React.ReactNode }) {
  const { disable3D, ready } = usePerfProfile();
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadingPercent, setLoadingPercent] = React.useState(0);

  const percentObjRef = React.useRef({ value: 0 });
  const tweenRef = React.useRef<gsap.core.Tween | null>(null);
  const finishTimerRef = React.useRef<number | null>(null);
  const mountTimeRef = React.useRef(0);
  const completedRef = React.useRef(false);

  const effectiveLoading = isLoading && !(ready && disable3D);

  const completeExit = React.useCallback((holdMs = COMPLETE_HOLD_MS) => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
    }
    setLoadingPercent(100);
    finishTimerRef.current = window.setTimeout(() => {
      setIsLoading(false);
    }, holdMs);
  }, []);

  const bypassLoading = React.useCallback(
    (immediate = false) => {
      if (completedRef.current) return;
      if (immediate) {
        tweenRef.current?.kill();
        completeExit(0);
        return;
      }

      const elapsed =
        mountTimeRef.current > 0
          ? performance.now() - mountTimeRef.current
          : 0;
      const remainingMs = MIN_DISPLAY_MS - elapsed;

      if (remainingMs <= 0) {
        tweenRef.current?.kill();
        completeExit();
        return;
      }

      // Finish counting smoothly to 100% over the remaining minimum display window
      tweenRef.current?.kill();
      tweenRef.current = gsap.to(percentObjRef.current, {
        value: 100,
        duration: remainingMs / 1000,
        ease: "power2.out",
        onUpdate: () => {
          setLoadingPercent(Math.round(percentObjRef.current.value));
        },
        onComplete: () => completeExit(),
      });
    },
    [completeExit],
  );

  React.useEffect(() => {
    if (ready && disable3D) {
      completedRef.current = true;
      tweenRef.current?.kill();
    }
  }, [ready, disable3D]);

  React.useEffect(() => {
    completedRef.current = false;
    mountTimeRef.current = performance.now();
    percentObjRef.current.value = 0;
    const tween = gsap.to(percentObjRef.current, {
      value: 100,
      duration: LOADING_TIME,
      ease: "power2.out",
      onUpdate: () => {
        setLoadingPercent(Math.round(percentObjRef.current.value));
      },
      onComplete: () => completeExit(),
    });
    tweenRef.current = tween;

    // Hard safety guard so slow networks/blocked GLB can never strand the curtain
    const guardTimer = window.setTimeout(() => {
      completedRef.current = true;
      tweenRef.current?.kill();
      setIsLoading(false);
    }, SAFETY_GUARD_MS);

    return () => {
      tweenRef.current?.kill();
      window.clearTimeout(guardTimer);
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, [completeExit]);

  return (
    <PreloaderContext.Provider
      value={{
        isLoading: effectiveLoading,
        loadingPercent: ready && disable3D ? 100 : loadingPercent,
        bypassLoading,
      }}
    >
      <AnimatePresence mode="wait">
        {effectiveLoading && <PreloaderCurtain key="qquest-preloader" />}
      </AnimatePresence>
      {children}
    </PreloaderContext.Provider>
  );
}

function PreloaderCurtain() {
  const { loadingPercent } = usePreloader();
  const { reducedMotion } = usePerfProfile();
  const [dimension, setDimension] = React.useState({ width: 0, height: 0 });

  React.useEffect(() => {
    const sync = () => {
      setDimension({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  const initialPath =
    dimension.width > 0
      ? `M0 0 L${dimension.width} 0 L${dimension.width} ${dimension.height} Q${dimension.width / 2} ${dimension.height + 300} 0 ${dimension.height} L0 0`
      : "";
  const targetPath =
    dimension.width > 0
      ? `M0 0 L${dimension.width} 0 L${dimension.width} ${dimension.height} Q${dimension.width / 2} ${dimension.height} 0 ${dimension.height} L0 0`
      : "";

  return (
    <motion.div
      aria-hidden="true"
      initial={{ top: 0 }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: 0 } }
          : {
              top: "-100dvh",
              transition: {
                duration: 0.65,
                ease: [0.76, 0, 0.24, 1],
                delay: 0.05,
              },
            }
      }
      className="fixed inset-0 z-[999] flex h-dvh w-full items-center justify-center overflow-hidden bg-background pointer-events-none select-none"
    >
      {dimension.width > 0 && (
        <>
          <motion.div
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="relative z-10 flex flex-col items-center gap-3 text-center"
          >
            <span className="font-mono text-xs tracking-[0.25em] uppercase text-muted-foreground">
              MIT-ADT · QUANTUM CLUB
            </span>
            <p className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Qquest.
            </p>
          </motion.div>

          <p className="fixed right-6 bottom-6 sm:right-10 sm:bottom-10 z-10 font-mono text-4xl sm:text-6xl font-bold tabular-nums text-foreground/85">
            {loadingPercent.toFixed(0)} %
          </p>

          <svg className="pointer-events-none absolute top-0 left-0 h-[calc(100%+300px)] w-full">
            <motion.path
              fill="var(--background)"
              initial={{ d: initialPath }}
              exit={
                reducedMotion
                  ? { d: targetPath, transition: { duration: 0 } }
                  : {
                      d: targetPath,
                      transition: {
                        duration: 0.6,
                        ease: [0.76, 0, 0.24, 1],
                        delay: 0.08,
                      },
                    }
              }
            />
          </svg>
        </>
      )}
    </motion.div>
  );
}
