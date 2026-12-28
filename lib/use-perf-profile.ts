"use client";

import * as React from "react";

/**
 * Cross-component motion preference: an explicit user override of the OS
 * `prefers-reduced-motion` setting, toggleable from the footer or mobile nav.
 *
 *   "on"  -> force full motion / 3D
 *   "off" -> force reduced motion (drop the 3D scene & decorative effects)
 *   null  -> follow the OS preference
 */
export type MotionPref = "on" | "off" | null;

const MOTION_PREF_KEY = "qquest:motion-pref";
let motionPref: MotionPref = null;
let motionInitialized = false;
const motionListeners = new Set<() => void>();

function ensureMotionInit() {
  if (motionInitialized || typeof window === "undefined") return;
  try {
    const v = localStorage.getItem(MOTION_PREF_KEY);
    motionPref = v === "on" || v === "off" ? v : null;
  } catch {
    /* storage blocked -- fall back to following the OS */
  }
  motionInitialized = true;
}

/** Set the explicit motion preference, or pass null to follow the OS again. */
export function setMotionPreference(pref: MotionPref) {
  motionPref = pref;
  try {
    if (pref) localStorage.setItem(MOTION_PREF_KEY, pref);
    else localStorage.removeItem(MOTION_PREF_KEY);
  } catch {
    /* ignore storage failures */
  }
  motionListeners.forEach((listener) => listener());
}

/** Opt back into full motion and 3D despite `prefers-reduced-motion`. */
export function enableMotion() {
  setMotionPreference("on");
}

function subscribeMotion(listener: () => void) {
  motionListeners.add(listener);
  return () => {
    motionListeners.delete(listener);
  };
}

function getMotionSnapshot(): MotionPref {
  ensureMotionInit();
  return motionPref;
}

function getMotionServerSnapshot(): MotionPref {
  return null;
}

interface EnvSignals {
  reducedMotion: boolean;
  isMobile: boolean;
  saveData: boolean;
  ready: boolean;
}

const SERVER_ENV_SIGNALS: EnvSignals = {
  reducedMotion: false,
  isMobile: false,
  saveData: false,
  ready: false,
};

let cachedClientSignals: EnvSignals | null = null;

function detectSaveData(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData ?? false
  );
}

function getEnvSnapshot(): EnvSignals {
  if (typeof window === "undefined") return SERVER_ENV_SIGNALS;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const saveData = detectSaveData();

  if (
    cachedClientSignals &&
    cachedClientSignals.reducedMotion === reducedMotion &&
    cachedClientSignals.isMobile === isMobile &&
    cachedClientSignals.saveData === saveData
  ) {
    return cachedClientSignals;
  }

  cachedClientSignals = {
    reducedMotion,
    isMobile,
    saveData,
    ready: true,
  };
  return cachedClientSignals;
}

function getEnvServerSnapshot(): EnvSignals {
  return SERVER_ENV_SIGNALS;
}

function subscribeEnv(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileMq = window.matchMedia("(max-width: 768px)");
  const connection = (
    navigator as Navigator & {
      connection?: EventTarget;
    }
  ).connection;

  motionMq.addEventListener("change", listener);
  mobileMq.addEventListener("change", listener);
  connection?.addEventListener?.("change", listener);

  return () => {
    motionMq.removeEventListener("change", listener);
    mobileMq.removeEventListener("change", listener);
    connection?.removeEventListener?.("change", listener);
  };
}

export type PerfProfile = {
  /** Effective reduced-motion (OS pref unless overridden by user toggle). */
  reducedMotion: boolean;
  /** Raw OS-level `prefers-reduced-motion`, ignoring user override. */
  rawReducedMotion: boolean;
  /** User has explicitly opted into full motion / 3D. */
  motionEnabled: boolean;
  /** Small viewport (<= 768px). */
  isMobile: boolean;
  /** Conserve mode: Data Saver is active. */
  lowEnd: boolean;
  /** Skip the interactive WebGL scene and show the static Bloch diagram. */
  disable3D: boolean;
  /** Skip purely decorative animations. */
  disableDecorative: boolean;
  /** Pixel-ratio ceiling for WebGL / canvas renderers (<= 2). */
  maxDpr: number;
  /** True once client detection has run (avoids SSR/CSR mismatch). */
  ready: boolean;
};

/**
 * Single source of truth for motion preferences and WebGL/3D rendering budget.
 * Uses `useSyncExternalStore` so SSR/hydration match deterministically without
 * triggering cascading `setState` inside effects.
 */
export function usePerfProfile(): PerfProfile {
  const {
    reducedMotion: rawReducedMotion,
    isMobile,
    saveData,
    ready,
  } = React.useSyncExternalStore(
    subscribeEnv,
    getEnvSnapshot,
    getEnvServerSnapshot,
  );

  const motionPref = React.useSyncExternalStore(
    subscribeMotion,
    getMotionSnapshot,
    getMotionServerSnapshot,
  );

  return React.useMemo<PerfProfile>(() => {
    const reducedMotion =
      !ready ||
      (motionPref === "on"
        ? false
        : motionPref === "off"
          ? true
          : rawReducedMotion);
    const motionEnabled = motionPref === "on";
    const lowEnd = saveData;
    const disable3D = reducedMotion || saveData;
    const disableDecorative = reducedMotion;
    const maxDpr = isMobile ? 1.5 : 2;

    return {
      reducedMotion,
      rawReducedMotion,
      motionEnabled,
      isMobile,
      lowEnd,
      disable3D,
      disableDecorative,
      maxDpr,
      ready,
    };
  }, [rawReducedMotion, motionPref, isMobile, saveData, ready]);
}
