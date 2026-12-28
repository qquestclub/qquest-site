"use client";

import * as React from "react";

export type SceneStatus = "idle" | "loading" | "ready" | "failed";

let currentStatus: SceneStatus = "idle";
const listeners = new Set<() => void>();

/** Publish current WebGL Bloch scene readiness for fallback/interactive HUD switching. */
export function setSceneStatus(status: SceneStatus) {
  if (currentStatus === status) return;
  currentStatus = status;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): SceneStatus {
  return currentStatus;
}

function getServerSnapshot(): SceneStatus {
  return "idle";
}

/** Subscribe safely to the Home 3D scene status without hydration mismatch. */
export function useSceneStatus(): SceneStatus {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
