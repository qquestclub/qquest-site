"use client";

import gsap from "gsap";
import * as React from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  type BlochChoreographyController,
  createBlochChoreography,
  type HomeSection,
} from "@/components/home/bloch-motion";
import { usePreloader } from "@/components/home/Preloader";
import {
  KEY_TO_GATE,
  setHoveredBlochPart,
  triggerQuantumGate,
  useQuantumGateState,
} from "@/components/home/quantum-gates";
import { setSceneStatus } from "@/components/home/scene-health";
import { usePerfProfile } from "@/lib/use-perf-profile";

const MODEL_URL = "/3d-model/bloch-sphere-wavefunction.glb";
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);

const PART_LABELS: Record<string, string> = {
  State_Vector_And_Projections: "State Vector |ψ⟩ (Click to apply gate)",
  Bloch_Sphere_And_Grid: "Bloch Sphere Coordinates",
  Wave_Function_Projection: "Wavefunction Phase Projection",
  Electron_Probability_Cloud: "Quantum Probability Cloud",
  Quantum_Axes_And_Core: "Basis Axes |0⟩, |1⟩, |+⟩, |+i⟩",
};

function findNamedAncestor(obj: THREE.Object3D | null): string | null {
  let cursor = obj;
  while (cursor) {
    if (cursor.name && PART_LABELS[cursor.name]) {
      return PART_LABELS[cursor.name];
    }
    cursor = cursor.parent;
  }
  return null;
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.Line ||
      obj instanceof THREE.Points
    ) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of Object.keys(mat)) {
          const val = (mat as unknown as Record<string, unknown>)[key];
          if (val && typeof val === "object" && "isTexture" in val) {
            (val as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

export interface BlochSceneProps {
  onError?: (err: Error) => void;
}

/**
 * Fixed full-viewport Three.js Bloch Sphere + Wavefunction GLB canvas synced to
 * GSAP ScrollTrigger across all 5 Home sections, SU(2) gate controls, and hover/drag tilt.
 */
export function BlochScene({ onError }: BlochSceneProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const { isMobile, maxDpr, disable3D, ready } = usePerfProfile();
  const { isLoading, bypassLoading } = usePreloader();
  const { activeGate, gateCount } = useQuantumGateState();

  const onErrorRef = React.useRef(onError);
  const bypassRef = React.useRef(bypassLoading);
  const isMobileRef = React.useRef(isMobile);
  const maxDprRef = React.useRef(maxDpr);
  const entrancePlayedRef = React.useRef(false);
  const choreographyRef = React.useRef<BlochChoreographyController | null>(
    null,
  );
  const activeSectionRef = React.useRef<HomeSection>("hero");

  // Shared gate animation target refs
  const gateTargetRef = React.useRef({
    theta: activeGate.theta,
    phi: activeGate.phi,
  });
  const gateCurrentRef = React.useRef({
    theta: activeGate.theta,
    phi: activeGate.phi,
  });
  const gatePulseRef = React.useRef({ value: 0 });

  React.useEffect(() => {
    onErrorRef.current = onError;
    bypassRef.current = bypassLoading;
    isMobileRef.current = isMobile;
    maxDprRef.current = maxDpr;
  });

  // Smoothly interpolate Bloch state vector whenever user activates H/X/Y/Z/S/T/R
  React.useEffect(() => {
    gsap.to(gateTargetRef.current, {
      theta: activeGate.theta,
      phi: activeGate.phi,
      duration: 0.8,
      ease: "back.out(1.4)",
    });
    gatePulseRef.current.value = 1;
    gsap.to(gatePulseRef.current, {
      value: 0,
      duration: 0.65,
      ease: "power2.out",
    });
  }, [activeGate, gateCount]);

  // Trigger elastic pop-in right as the preloader lifts
  React.useEffect(() => {
    if (!isLoading && choreographyRef.current && !entrancePlayedRef.current) {
      entrancePlayedRef.current = true;
      choreographyRef.current.playEntrance();
    }
  }, [isLoading]);

  // Keyboard shortcuts for quantum gates while inside Home
  React.useEffect(() => {
    if (!ready || disable3D) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const gateId = KEY_TO_GATE[e.key.toLowerCase()];
      if (gateId) {
        triggerQuantumGate(gateId);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ready, disable3D]);

  React.useEffect(() => {
    if (!ready || disable3D) return;
    const hostEl = hostRef.current;
    if (!hostEl) return;

    let disposed = false;
    setSceneStatus("loading");

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch (err) {
      setSceneStatus("failed");
      onErrorRef.current?.(
        err instanceof Error ? err : new Error("WebGL initialization failed"),
      );
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    hostEl.appendChild(canvas);

    const applySize = () => {
      const w = Math.max(hostEl.clientWidth || window.innerWidth, 1);
      const h = Math.max(hostEl.clientHeight || window.innerHeight, 1);
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, maxDprRef.current),
      );
      renderer.setSize(w, h, false);
      return { w, h };
    };

    const initialSize = applySize();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      initialSize.w / initialSize.h,
      0.1,
      100,
    );
    camera.position.set(0, 0.35, 9.6);
    camera.lookAt(0, 0, 0);

    // Theme-neutral balanced 3-point quantum illumination
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 1.35);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(5, 7, 6);
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
    rimLight.position.set(-5, -3, -4);
    scene.add(hemiLight, keyLight, rimLight);

    const rigGroup = new THREE.Group();
    const dragTiltGroup = new THREE.Group();
    rigGroup.add(dragTiltGroup);
    scene.add(rigGroup);

    let loadedRoot: THREE.Object3D | null = null;
    let stateVectorGroup: THREE.Object3D | null = null;
    let phasePlaneGroup: THREE.Object3D | null = null;
    let waveTubesGroup: THREE.Object3D | null = null;
    let realWaveMesh: THREE.Object3D | null = null;
    let imagWaveMesh: THREE.Object3D | null = null;
    let electronCloudGroup: THREE.Object3D | null = null;

    const baseStateQuat = new THREE.Quaternion();
    const baseWaveQuat = new THREE.Quaternion();
    const baseCloudQuat = new THREE.Quaternion();
    let baseWaveTubesY = 0;

    const qPhi = new THREE.Quaternion();
    const qTheta = new THREE.Quaternion();
    const qCloud = new THREE.Quaternion();
    const qWave = new THREE.Quaternion();

    const pointerDrag = {
      active: false,
      startX: 0,
      startY: 0,
      rotX: 0,
      rotY: 0,
    };
    const pointerNdc = new THREE.Vector2(-99, -99);
    const raycaster = new THREE.Raycaster();
    let hoverCheckTick = 0;

    let rafId: number | null = null;
    let simElapsed = 0;
    let lastTs: number | null = null;
    let isTabVisible = !document.hidden;
    let isScrollAreaVisible = true;

    const shouldRun = () => !disposed && isTabVisible && isScrollAreaVisible;

    const tick = (now: number) => {
      rafId = null;
      if (!shouldRun()) return;

      if (lastTs === null) lastTs = now;
      const delta = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      simElapsed += delta;

      // Smooth drag tilt decay when not actively dragging
      if (!pointerDrag.active) {
        pointerDrag.rotX *= Math.pow(0.92, delta * 60);
        pointerDrag.rotY *= Math.pow(0.92, delta * 60);
      }
      dragTiltGroup.rotation.x +=
        (pointerDrag.rotX - dragTiltGroup.rotation.x) * Math.min(1, delta * 9);
      dragTiltGroup.rotation.y +=
        (pointerDrag.rotY - dragTiltGroup.rotation.y) * Math.min(1, delta * 9);

      // Update current gate angles + continuous subtle Larmor precession
      gateCurrentRef.current.theta = gateTargetRef.current.theta;
      gateCurrentRef.current.phi = gateTargetRef.current.phi;

      const larmorPhase = gateCurrentRef.current.phi + simElapsed * 0.45;
      const polarAngle =
        gateCurrentRef.current.theta + Math.sin(simElapsed * 1.1) * 0.04;
      const pulseScale = 1 + gatePulseRef.current.value * 0.08;

      if (stateVectorGroup) {
        qPhi.setFromAxisAngle(Y_AXIS, larmorPhase);
        qTheta.setFromAxisAngle(Z_AXIS, -polarAngle);
        stateVectorGroup.quaternion
          .copy(qPhi)
          .multiply(qTheta)
          .multiply(baseStateQuat);
        if (gatePulseRef.current.value > 0.002) {
          stateVectorGroup.scale.setScalar(pulseScale);
        }
      }

      if (waveTubesGroup) {
        qWave.setFromAxisAngle(Y_AXIS, larmorPhase);
        waveTubesGroup.quaternion.copy(qWave).multiply(baseWaveQuat);
        if (activeSectionRef.current !== "join-section") {
          waveTubesGroup.position.y =
            baseWaveTubesY + Math.sin(simElapsed * 1.4) * 0.03;
        }
      }

      if (phasePlaneGroup) {
        phasePlaneGroup.rotation.y = -simElapsed * 0.18;
      }

      if (realWaveMesh) {
        realWaveMesh.scale.y = 1 + Math.sin(simElapsed * 2.1) * 0.07;
      }
      if (imagWaveMesh) {
        imagWaveMesh.scale.y = 1 + Math.cos(simElapsed * 2.1) * 0.07;
      }

      if (electronCloudGroup) {
        qCloud.setFromAxisAngle(Y_AXIS, larmorPhase);
        electronCloudGroup.quaternion.copy(qCloud).multiply(baseCloudQuat);
        const breathe =
          1 +
          Math.sin(simElapsed * 1.6) * 0.025 +
          gatePulseRef.current.value * 0.06;
        electronCloudGroup.scale.setScalar(breathe);
      }

      // Throttled raycast hover check (every 4th frame) when hovering interactive sections
      hoverCheckTick++;
      if (
        loadedRoot &&
        hoverCheckTick % 4 === 0 &&
        pointerNdc.x >= -1 &&
        pointerNdc.x <= 1
      ) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObject(loadedRoot, true);
        const hitLabel =
          hits.length > 0 ? findNamedAncestor(hits[0].object) : null;
        setHoveredBlochPart(hitLabel);
        canvas.style.cursor = hitLabel ? "pointer" : "default";
      }

      renderer.render(scene, camera);

      if (shouldRun()) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const syncLoop = () => {
      if (shouldRun()) {
        if (rafId === null) {
          lastTs = null;
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    // Pause WebGL render loop completely when user scrolls past Home into Footer
    const scrollRoot = document.getElementById("home-scroll-root");
    const scrollObserver = scrollRoot
      ? new IntersectionObserver(
          (entries) => {
            if (!entries[0]) return;
            isScrollAreaVisible = entries[0].isIntersecting;
            syncLoop();
          },
          { threshold: 0.01 },
        )
      : null;
    if (scrollRoot && scrollObserver) {
      scrollObserver.observe(scrollRoot);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (disposed) return;
      const { w, h } = applySize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (choreographyRef.current) {
        choreographyRef.current.setSection(activeSectionRef.current);
      }
      renderer.render(scene, camera);
    });
    resizeObserver.observe(hostEl);

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerDrag.active = true;
      pointerDrag.startX = e.clientX;
      pointerDrag.startY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      }
      if (!pointerDrag.active) return;
      const dx = e.clientX - pointerDrag.startX;
      const dy = e.clientY - pointerDrag.startY;
      pointerDrag.startX = e.clientX;
      pointerDrag.startY = e.clientY;
      pointerDrag.rotY = THREE.MathUtils.clamp(
        pointerDrag.rotY + dx * 0.008,
        -1.1,
        1.1,
      );
      pointerDrag.rotX = THREE.MathUtils.clamp(
        pointerDrag.rotX + dy * 0.008,
        -0.75,
        0.75,
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pointerDrag.active) {
        const moved = Math.hypot(
          e.clientX - pointerDrag.startX,
          e.clientY - pointerDrag.startY,
        );
        pointerDrag.active = false;
        if (moved < 5 && loadedRoot) {
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObject(loadedRoot, true);
          if (hits.length > 0 && activeSectionRef.current === "quantum-stack") {
            const keys: Array<"H" | "X" | "Y" | "Z" | "S" | "T" | "RESET"> = [
              "H",
              "S",
              "T",
              "Z",
              "X",
              "Y",
              "RESET",
            ];
            const nextGate = keys[Math.floor(Math.random() * keys.length)];
            triggerQuantumGate(nextGate);
          }
        }
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      setSceneStatus("failed");
      onErrorRef.current?.(new Error("WebGL context lost"));
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) {
          disposeObject3D(gltf.scene);
          return;
        }

        loadedRoot = gltf.scene;

        // Normalize model centroid and uniform scale (~3.6 world units diameter)
        const bounds = new THREE.Box3().setFromObject(gltf.scene);
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 1);
        const normalizeScale = 3.7 / maxDim;

        gltf.scene.scale.setScalar(normalizeScale);
        gltf.scene.position.set(
          -center.x * normalizeScale,
          -center.y * normalizeScale,
          -center.z * normalizeScale,
        );

        dragTiltGroup.add(gltf.scene);

        stateVectorGroup =
          gltf.scene.getObjectByName("State_Vector_And_Projections") ?? null;
        phasePlaneGroup =
          gltf.scene.getObjectByName("Wave_Projection_Phase_Plane") ?? null;
        waveTubesGroup =
          gltf.scene.getObjectByName("Dynamic_Wave_Tubes") ?? null;
        realWaveMesh = gltf.scene.getObjectByName("Real_Wave_Re_Psi") ?? null;
        imagWaveMesh =
          gltf.scene.getObjectByName("Imaginary_Wave_Im_Psi") ?? null;
        electronCloudGroup =
          gltf.scene.getObjectByName("Electron_Probability_Cloud") ?? null;

        if (stateVectorGroup) baseStateQuat.copy(stateVectorGroup.quaternion);
        if (waveTubesGroup) {
          baseWaveQuat.copy(waveTubesGroup.quaternion);
          baseWaveTubesY = waveTubesGroup.position.y;
        }
        if (electronCloudGroup)
          baseCloudQuat.copy(electronCloudGroup.quaternion);

        const subgroups = [
          gltf.scene.getObjectByName("Bloch_Sphere_And_Grid"),
          gltf.scene.getObjectByName("Quantum_Axes_And_Core"),
          waveTubesGroup,
          electronCloudGroup,
          stateVectorGroup,
        ].filter((obj): obj is THREE.Object3D => Boolean(obj));

        choreographyRef.current = createBlochChoreography(
          { rigGroup, subgroups },
          () => isMobileRef.current || window.innerWidth < 768,
          (sec) => {
            activeSectionRef.current = sec;
          },
        );

        if (!isLoading) {
          entrancePlayedRef.current = true;
          choreographyRef.current.playEntrance();
        } else {
          choreographyRef.current.setSection("hero");
        }

        setSceneStatus("ready");
        bypassRef.current();
        syncLoop();
      },
      undefined,
      (err) => {
        if (disposed) return;
        setSceneStatus("failed");
        onErrorRef.current?.(
          err instanceof Error
            ? err
            : new Error("Failed to load Bloch sphere GLB"),
        );
      },
    );

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      choreographyRef.current?.destroy();
      choreographyRef.current = null;
      scrollObserver?.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (loadedRoot) disposeObject3D(loadedRoot);
      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentElement === hostEl) hostEl.removeChild(canvas);
      setSceneStatus("idle");
      setHoveredBlochPart(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, disable3D]);

  if (!ready || disable3D) {
    return null;
  }

  return (
    <div
      ref={hostRef}
      aria-label="Interactive 3D Bloch sphere and wavefunction model"
      className="fixed inset-0 z-0 h-dvh w-screen"
    />
  );
}
