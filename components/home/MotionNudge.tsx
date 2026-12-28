"use client";

import * as React from "react";
import { enableMotion, usePerfProfile } from "@/lib/use-perf-profile";

/**
 * Subtle opt-in prompt shown only when OS `prefers-reduced-motion` is active
 * and the user hasn't yet opted into full Home 3D animations.
 */
export function MotionNudge() {
  const { ready, rawReducedMotion, motionEnabled } = usePerfProfile();
  const [dismissed, setDismissed] = React.useState(false);

  if (!ready || !rawReducedMotion || motionEnabled || dismissed) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-border bg-card/95 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur-md"
    >
      <span className="text-muted-foreground">
        Reduced motion is on — showing static Bloch sphere.
      </span>
      <button
        type="button"
        onClick={enableMotion}
        className="shrink-0 rounded-md bg-foreground px-2.5 py-1 font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Enable 3D
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss reduced-motion notice"
        className="shrink-0 rounded px-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        ×
      </button>
    </div>
  );
}
