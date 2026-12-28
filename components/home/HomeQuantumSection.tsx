"use client";

import * as React from "react";
import { BlochSphereFallback } from "@/components/home/BlochSphereFallback";
import {
  QUANTUM_GATES,
  triggerQuantumGate,
  useQuantumGateState,
} from "@/components/home/quantum-gates";
import { useSceneStatus } from "@/components/home/scene-health";
import { SectionHeader } from "@/components/home/SectionHeader";
import { SectionWrapper } from "@/components/home/SectionWrapper";
import { usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

const STACK_CARDS = [
  {
    name: "IBM Quantum Hardware",
    tag: "PROCESSORS",
    desc: "Running circuits on real Heron and Eagle superconducting transmon backends.",
  },
  {
    name: "Qiskit 1.0 & OpenQASM",
    tag: "SDK & IR",
    desc: "Building parametric circuits, transpiler passes, and state tomography tools.",
  },
  {
    name: "Bell State Tomography",
    tag: "LABS",
    desc: "Benchmarking entanglement fidelity, readout calibration, and gate noise profiles.",
  },
  {
    name: "Quantum 101 Workshops",
    tag: "EDUCATION",
    desc: "Beginner-friendly campus sessions covering linear algebra, qubits, and gates.",
  },
  {
    name: "Cutting Qubit Digest",
    tag: "PUBLICATION",
    desc: "Weekly primary-source breakdowns of arXiv preprints and India’s quantum roadmap.",
  },
  {
    name: "Open-Source Repositories",
    tag: "COMMUNITY",
    desc: "MIT-ADT student notebooks, workshop slides, and club infrastructure under MIT license.",
  },
];

/**
 * Interactive 3D Quantum Stack showcase (mirrors 3d-portfolio's SkillsSection):
 * displays interactive SU(2) gate controls synchronized with the centered Bloch sphere,
 * falling back cleanly to the static diagram + stack grid when 3D is off/unavailable.
 */
export function HomeQuantumSection() {
  const { disable3D, lowEnd, ready } = usePerfProfile();
  const sceneStatus = useSceneStatus();
  const { activeGate, hoveredPart } = useQuantumGateState();

  const showStaticFallback = ready && (disable3D || sceneStatus === "failed");

  if (showStaticFallback) {
    return (
      <SectionWrapper
        id="quantum-stack"
        className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-4 py-24"
      >
        <SectionHeader
          id="quantum-stack"
          title="Quantum Stack"
          desc="Core hardware platforms, open-source tooling, and weekly club programs."
          className="static mb-12 md:mb-16"
        />

        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BlochSphereFallback
              reason={lowEnd ? "save-data" : disable3D ? "reduced-motion" : "no-webgl"}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {STACK_CARDS.map((card) => (
              <div
                key={card.name}
                className="rounded-xl border border-border bg-card/85 p-5 shadow-xs transition-colors hover:border-foreground/30"
              >
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  {card.tag}
                </span>
                <h3 className="mt-1.5 text-lg font-semibold text-foreground">
                  {card.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </SectionWrapper>
    );
  }

  return (
    <SectionWrapper
      id="quantum-stack"
      className="pointer-events-none flex min-h-screen w-full flex-col justify-between pb-12 md:min-h-[145dvh]"
    >
      <SectionHeader
        id="quantum-stack"
        title="Quantum Stack"
        desc={hoveredPart ?? `${activeGate.title} — ${activeGate.desc}`}
        className="mb-12 md:mb-0"
      />

      <div className="flex-1" aria-hidden="true" />

      <div className="pointer-events-auto sticky bottom-6 z-20 mx-auto w-full max-w-2xl px-4">
        <div
          data-canvas-interactive="true"
          className="rounded-2xl border border-border bg-card/85 p-3.5 shadow-lg backdrop-blur-md dark:bg-card/75"
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="font-mono text-xs font-semibold text-foreground sm:text-sm">
              {activeGate.ket}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              Press H, X, Y, Z, S, T, R or tap a gate
            </span>
          </div>

          <div
            role="group"
            aria-label="Single-qubit quantum gates"
            className="flex flex-wrap items-center gap-1.5"
          >
            {QUANTUM_GATES.map((gate) => {
              const selected = activeGate.id === gate.id;
              return (
                <button
                  key={gate.id}
                  type="button"
                  onClick={() => triggerQuantumGate(gate.id)}
                  className={cn(
                    "cursor-can-hover inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    selected
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background/70 text-foreground hover:border-foreground/50 hover:bg-muted",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ backgroundColor: gate.color }}
                  />
                  <span>{gate.label}</span>
                </button>
              );
            })}
          </div>

          <span className="sr-only" aria-live="polite">
            {activeGate.title}. State: {activeGate.ket}
          </span>
        </div>
      </div>
    </SectionWrapper>
  );
}
