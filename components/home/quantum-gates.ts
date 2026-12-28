"use client";

import * as React from "react";

export type GateId = "RESET" | "H" | "X" | "Y" | "Z" | "S" | "T";

export interface QuantumGateDef {
  id: GateId;
  keyHint: string;
  label: string;
  title: string;
  ket: string;
  desc: string;
  color: string;
  /** Target Euler rotation applied to State_Vector_And_Projections relative to base |0> */
  theta: number;
  phi: number;
}

export const QUANTUM_GATES: QuantumGateDef[] = [
  {
    id: "RESET",
    keyHint: "R",
    label: "|0⟩",
    title: "Reset · Ground State",
    ket: "|ψ⟩ = |0⟩",
    desc: "Projects qubit back to computational north pole |0⟩.",
    color: "#38bdf8",
    theta: 0,
    phi: 0,
  },
  {
    id: "H",
    keyHint: "H",
    label: "H",
    title: "Hadamard Gate (H)",
    ket: "|ψ⟩ = (|0⟩ + |1⟩) / √2 = |+⟩",
    desc: "Creates equal superposition on the equator along the X-axis.",
    color: "#3b82f6",
    theta: Math.PI / 2,
    phi: 0,
  },
  {
    id: "X",
    keyHint: "X",
    label: "X",
    title: "Pauli-X (Bit Flip)",
    ket: "|ψ⟩ = |1⟩",
    desc: "Rotates π radians around X, flipping north pole |0⟩ to |1⟩.",
    color: "#ec4899",
    theta: Math.PI,
    phi: 0,
  },
  {
    id: "Y",
    keyHint: "Y",
    label: "Y",
    title: "Pauli-Y Rotation",
    ket: "|ψ⟩ = i|1⟩",
    desc: "Rotates π radians around Y, combining bit and phase flip.",
    color: "#a855f7",
    theta: Math.PI,
    phi: Math.PI / 2,
  },
  {
    id: "Z",
    keyHint: "Z",
    label: "Z",
    title: "Pauli-Z (Phase Flip)",
    ket: "|ψ⟩ = (|0⟩ - |1⟩) / √2 = |-⟩",
    desc: "Flips equatorial relative phase by π radians around Z.",
    color: "#10b981",
    theta: Math.PI / 2,
    phi: Math.PI,
  },
  {
    id: "S",
    keyHint: "S",
    label: "S",
    title: "Phase Gate (√Z)",
    ket: "|ψ⟩ = (|0⟩ + i|1⟩) / √2 = |+i⟩",
    desc: "Quarter-turn π/2 azimuthal phase rotation on the Bloch equator.",
    color: "#06b6d4",
    theta: Math.PI / 2,
    phi: Math.PI / 2,
  },
  {
    id: "T",
    keyHint: "T",
    label: "T",
    title: "π/8 Gate (T)",
    ket: "|ψ⟩ = (|0⟩ + e^(iπ/4)|1⟩) / √2",
    desc: "Eighth-turn π/4 phase shift enabling universal quantum gates.",
    color: "#f59e0b",
    theta: Math.PI / 2,
    phi: Math.PI / 4,
  },
];

export const KEY_TO_GATE: Record<string, GateId> = {
  r: "RESET",
  h: "H",
  x: "X",
  y: "Y",
  z: "Z",
  s: "S",
  t: "T",
};

interface QuantumInteractionState {
  activeGate: QuantumGateDef;
  hoveredPart: string | null;
  gateCount: number;
}

const DEFAULT_STATE: QuantumInteractionState = {
  activeGate: QUANTUM_GATES[1], // Start showcased at Hadamard superposition |+> or neutral
  hoveredPart: null,
  gateCount: 0,
};

let state: QuantumInteractionState = DEFAULT_STATE;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function triggerQuantumGate(gateId: GateId) {
  const found = QUANTUM_GATES.find((g) => g.id === gateId);
  if (!found) return;
  state = {
    ...state,
    activeGate: found,
    gateCount: state.gateCount + 1,
  };
  emit();
}

export function cycleQuantumGate() {
  const idx = QUANTUM_GATES.findIndex((g) => g.id === state.activeGate.id);
  const next = QUANTUM_GATES[(idx + 1) % QUANTUM_GATES.length];
  triggerQuantumGate(next.id);
}

export function setHoveredBlochPart(part: string | null) {
  if (state.hoveredPart === part) return;
  state = { ...state, hoveredPart: part };
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

function getServerSnapshot() {
  return DEFAULT_STATE;
}

export function useQuantumGateState(): QuantumInteractionState {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
