"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import { usePreloader } from "@/components/home/Preloader";
import { setSceneStatus } from "@/components/home/scene-health";
import { usePerfProfile } from "@/lib/use-perf-profile";

const LazyBlochScene = dynamic(
  () => import("@/components/home/BlochScene").then((m) => m.BlochScene),
  { ssr: false },
);

let cachedWebglSupport: boolean | null = null;
const emptySubscribe = () => () => {};

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedWebglSupport !== null) return cachedWebglSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext("experimental-webgl");
    if (!gl) {
      cachedWebglSupport = false;
      return false;
    }
    (gl as WebGLRenderingContext)
      .getExtension("WEBGL_lose_context")
      ?.loseContext();
    cachedWebglSupport = true;
    return true;
  } catch {
    cachedWebglSupport = false;
    return false;
  }
}

function getWebglSnapshot(): boolean | null {
  return detectWebGLSupport();
}

function getWebglServerSnapshot(): boolean | null {
  return null;
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Coordinates WebGL capability check, error boundary, and lazy client loading
 * for the fixed Home 3D Bloch sphere background.
 */
export function BlochBackground() {
  const { disable3D, ready } = usePerfProfile();
  const { bypassLoading } = usePreloader();
  const webglOk = React.useSyncExternalStore(
    emptySubscribe,
    getWebglSnapshot,
    getWebglServerSnapshot,
  );
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (!ready) return;
    if (disable3D || webglOk === false) {
      setSceneStatus("failed");
      bypassLoading(true);
    }
  }, [ready, disable3D, webglOk, bypassLoading]);

  const handleSceneError = React.useCallback(() => {
    setFailed(true);
    setSceneStatus("failed");
    bypassLoading(true);
  }, [bypassLoading]);

  if (!ready || disable3D || webglOk !== true || failed) {
    return null;
  }

  return (
    <SceneErrorBoundary onError={handleSceneError}>
      <LazyBlochScene onError={handleSceneError} />
    </SceneErrorBoundary>
  );
}
