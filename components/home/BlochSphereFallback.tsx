import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BlochFallbackReason =
  | "loading"
  | "reduced-motion"
  | "save-data"
  | "no-webgl"
  | "error";

export interface BlochSphereFallbackProps {
  isLoading?: boolean;
  reason?: BlochFallbackReason;
  className?: string;
  children?: ReactNode;
}

const REASON_LABELS: Record<BlochFallbackReason, string> = {
  loading: "Initializing interactive 3D Bloch sphere…",
  "reduced-motion": "Static Bloch sphere · Reduced motion",
  "save-data": "Static Bloch sphere · Data saver",
  "no-webgl": "Static Bloch sphere · WebGL unavailable",
  error: "Static Bloch sphere diagram",
};

export function BlochSphereFallback({
  isLoading = false,
  reason = isLoading ? "loading" : "no-webgl",
  className,
  children,
}: BlochSphereFallbackProps) {
  const statusText = REASON_LABELS[isLoading ? "loading" : reason];

  return (
    <div
      className={cn(
        "relative flex aspect-square w-full min-w-0 max-w-full min-h-[320px] sm:min-h-[380px] md:min-h-[440px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-border/80 bg-card/60 p-4 sm:p-6 shadow-sm",
        className,
      )}
    >
      <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2 font-mono">
          <span
            aria-hidden="true"
            className={cn(
              "size-2 rounded-full",
              isLoading
                ? "bg-sky-500 motion-safe:animate-pulse"
                : "bg-sky-600 dark:bg-sky-400",
            )}
          />
          {statusText}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          Qubit State
        </span>
      </div>

      <div className="relative flex min-h-0 w-full flex-1 items-center justify-center py-2">
        <svg
          viewBox="0 0 360 360"
          role="img"
          aria-label="Bloch sphere diagram representing a single-qubit quantum state |ψ⟩ between north pole |0⟩ and south pole |1⟩"
          className="h-full max-h-[290px] w-full max-w-[290px] select-none"
        >
          <title>Bloch Sphere Quantum State Diagram</title>
          <desc>
            A unit sphere with vertical basis poles |0⟩ and |1⟩, equatorial
            superposition plane with |+⟩ and |+i⟩ axes, a state vector |ψ⟩ at
            polar angle θ and azimuthal phase φ, and a projected phase plane
            underneath.
          </desc>
          <defs>
            <radialGradient id="bloch-sphere-fill" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#6366f1" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.06" />
            </radialGradient>
            <linearGradient
              id="bloch-vector-grad"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
            <marker
              id="bloch-arrow"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#ec4899" />
            </marker>
          </defs>

          {/* Subtle lower wave-function phase plane */}
          <ellipse
            cx="180"
            cy="312"
            rx="104"
            ry="22"
            fill="#38bdf8"
            fillOpacity="0.07"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <path
            d="M 96 312 Q 138 294 180 312 T 264 312"
            fill="none"
            stroke="#0ea5e9"
            strokeOpacity="0.65"
            strokeWidth="1.6"
          />
          <path
            d="M 108 315 Q 144 330 180 315 T 252 315"
            fill="none"
            stroke="#8b5cf6"
            strokeOpacity="0.55"
            strokeWidth="1.4"
          />

          {/* Main sphere shell */}
          <circle
            cx="180"
            cy="158"
            r="108"
            fill="url(#bloch-sphere-fill)"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />

          {/* Meridian ring */}
          <ellipse
            cx="180"
            cy="158"
            rx="52"
            ry="108"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Equatorial back arc & front arc */}
          <path
            d="M 72 158 A 108 34 0 0 1 288 158"
            fill="none"
            stroke="#0ea5e9"
            strokeOpacity="0.35"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <path
            d="M 72 158 A 108 34 0 0 0 288 158"
            fill="none"
            stroke="#0ea5e9"
            strokeOpacity="0.85"
            strokeWidth="1.75"
          />

          {/* Z-axis (|0> to |1>) */}
          <line
            x1="180"
            y1="38"
            x2="180"
            y2="278"
            stroke="#3b82f6"
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          {/* X-axis (forward-left to back-right) */}
          <line
            x1="126"
            y1="182"
            x2="234"
            y2="134"
            stroke="#ef4444"
            strokeOpacity="0.55"
            strokeWidth="1.25"
          />
          {/* Y-axis (left to right) */}
          <line
            x1="72"
            y1="158"
            x2="288"
            y2="158"
            stroke="#10b981"
            strokeOpacity="0.5"
            strokeWidth="1.25"
          />

          {/* Equatorial projection guide */}
          <line
            x1="180"
            y1="158"
            x2="234"
            y2="174"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <line
            x1="234"
            y1="174"
            x2="234"
            y2="92"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <line
            x1="234"
            y1="174"
            x2="234"
            y2="312"
            stroke="#a855f7"
            strokeOpacity="0.32"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <circle cx="234" cy="174" r="3" fill="#0ea5e9" />
          <circle cx="234" cy="312" r="3.2" fill="#a855f7" />

          {/* Polar angle theta & phase angle phi arcs */}
          <path
            d="M 180 124 A 34 34 0 0 1 201 131"
            fill="none"
            stroke="#a855f7"
            strokeWidth="1.5"
          />
          <path
            d="M 164 166 A 24 9 0 0 0 201 164"
            fill="none"
            stroke="#06b6d4"
            strokeWidth="1.5"
          />

          {/* Origin core */}
          <circle cx="180" cy="158" r="4.5" fill="#7c3aed" />

          {/* State vector |psi> */}
          <line
            x1="180"
            y1="158"
            x2="231"
            y2="95"
            stroke="url(#bloch-vector-grad)"
            strokeWidth="3"
            strokeLinecap="round"
            markerEnd="url(#bloch-arrow)"
          />
          <circle
            cx="234"
            cy="92"
            r="5.5"
            fill="#f472b6"
            stroke="#ffffff"
            strokeWidth="1.5"
          />

          {/* Labels */}
          <text
            x="180"
            y="26"
            textAnchor="middle"
            className="fill-foreground font-mono text-[13px] font-semibold"
          >
            |0⟩
          </text>
          <text
            x="180"
            y="292"
            textAnchor="middle"
            className="fill-foreground font-mono text-[13px] font-semibold"
          >
            |1⟩
          </text>
          <text
            x="114"
            y="194"
            textAnchor="end"
            className="fill-muted-foreground font-mono text-[11px]"
          >
            |+⟩
          </text>
          <text
            x="297"
            y="162"
            textAnchor="start"
            className="fill-muted-foreground font-mono text-[11px]"
          >
            |+i⟩
          </text>
          <text
            x="196"
            y="119"
            className="fill-foreground font-mono text-[11px] font-medium"
          >
            θ
          </text>
          <text
            x="185"
            y="177"
            className="fill-foreground font-mono text-[11px] font-medium"
          >
            φ
          </text>
          <text
            x="244"
            y="88"
            className="fill-foreground font-mono text-[13px] font-semibold"
          >
            |ψ⟩
          </text>
        </svg>
      </div>

      <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 sm:flex-nowrap sm:gap-3">
        <p className="min-w-0 flex-1 break-words font-mono text-[11px] text-foreground/85 sm:text-xs">
          |ψ⟩ = cos(θ/2)|0⟩ + e<sup className="text-[10px]">iφ</sup>sin(θ/2)|1⟩
        </p>
        {children}
      </div>
    </div>
  );
}

export default BlochSphereFallback;
