"use client";

import { Zap, ZapOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setMotionPreference, usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

/**
 * Accessible toggle for overriding OS `prefers-reduced-motion` across animations
 * and the 3D Bloch sphere scene. Persists under `qquest:motion-pref`.
 */
export function MotionToggle({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { ready, reducedMotion } = usePerfProfile();
  const motionOn = ready ? !reducedMotion : true;
  const Icon = motionOn ? Zap : ZapOff;

  return (
    <Button
      type="button"
      variant="outline"
      size={compact ? "sm" : "default"}
      onClick={() => setMotionPreference(reducedMotion ? "on" : "off")}
      aria-pressed={ready ? reducedMotion : false}
      aria-label={
        motionOn ? "Reduce motion and disable 3D" : "Enable motion and 3D"
      }
      className={cn(
        "gap-2 text-xs font-medium text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{motionOn ? "Reduce motion" : "Enable motion"}</span>
    </Button>
  );
}
