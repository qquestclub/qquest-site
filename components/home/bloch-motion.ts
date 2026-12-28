import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

export type HomeSection =
  | "hero"
  | "quantum-stack"
  | "highlights"
  | "projects"
  | "join-section";

interface PoseVector {
  x: number;
  y: number;
  z: number;
}

interface SectionPose {
  position: PoseVector;
  rotation: PoseVector;
  scale: PoseVector;
}

const SECTION_POSES: Record<
  HomeSection,
  { desktop: SectionPose; mobile: SectionPose }
> = {
  hero: {
    desktop: {
      scale: { x: 0.94, y: 0.94, z: 0.94 },
      position: { x: 2.35, y: -0.1, z: 0 },
      rotation: { x: 0.16, y: -0.35, z: 0.04 },
    },
    mobile: {
      scale: { x: 0.54, y: 0.54, z: 0.54 },
      position: { x: 0, y: -1.85, z: 0 },
      rotation: { x: 0.2, y: -0.25, z: 0 },
    },
  },
  "quantum-stack": {
    desktop: {
      scale: { x: 1.06, y: 1.06, z: 1.06 },
      position: { x: 0, y: 0.05, z: 0 },
      rotation: { x: 0.24, y: 0.35, z: 0 },
    },
    mobile: {
      scale: { x: 0.72, y: 0.72, z: 0.72 },
      position: { x: 0, y: 0.3, z: 0 },
      rotation: { x: 0.22, y: 0.2, z: 0 },
    },
  },
  highlights: {
    desktop: {
      scale: { x: 0.68, y: 0.68, z: 0.68 },
      position: { x: -2.6, y: -0.15, z: 0 },
      rotation: { x: 0.32, y: 0.95, z: -0.06 },
    },
    mobile: {
      scale: { x: 0.48, y: 0.48, z: 0.48 },
      position: { x: 0, y: -1.9, z: 0 },
      rotation: { x: 0.3, y: 0.85, z: 0 },
    },
  },
  projects: {
    desktop: {
      scale: { x: 0.84, y: 0.84, z: 0.84 },
      position: { x: 1.9, y: 0.2, z: 0 },
      rotation: { x: Math.PI * 0.85, y: Math.PI / 3, z: Math.PI },
    },
    mobile: {
      scale: { x: 0.56, y: 0.56, z: 0.56 },
      position: { x: 0, y: 1.55, z: 0 },
      rotation: { x: Math.PI * 0.85, y: Math.PI / 3, z: Math.PI },
    },
  },
  "join-section": {
    desktop: {
      scale: { x: 0.86, y: 0.86, z: 0.86 },
      position: { x: 2.3, y: -0.15, z: 0 },
      rotation: { x: 0.14, y: -0.45, z: 0.08 },
    },
    mobile: {
      scale: { x: 0.6, y: 0.6, z: 0.6 },
      position: { x: 0, y: -1.45, z: 0 },
      rotation: { x: 0.16, y: -0.4, z: 0.06 },
    },
  },
};

export function getBlochPose(section: HomeSection, isMobile: boolean): SectionPose {
  return SECTION_POSES[section][isMobile ? "mobile" : "desktop"];
}

export interface BlochRigNodes {
  rigGroup: THREE.Group;
  subgroups: THREE.Object3D[];
}

export interface BlochChoreographyController {
  setSection: (section: HomeSection) => void;
  playEntrance: () => void;
  destroy: () => void;
}

/**
 * Sets up the GSAP + ScrollTrigger section poses, entrance reveal, and ambient
 * Hero/Join floating loops mirroring 3d-portfolio/src/components/keyboard/motion.ts.
 */
export function createBlochChoreography(
  nodes: BlochRigNodes,
  getIsMobile: () => boolean,
  onSectionChange?: (section: HomeSection) => void,
): BlochChoreographyController {
  const { rigGroup, subgroups } = nodes;
  const subgroupBaseY = subgroups.map((g) => g.position.y);

  let activeSection: HomeSection = "hero";
  let currentTweens: gsap.core.Tween[] = [];
  let triggers: ScrollTrigger[] = [];

  const heroBopTween = gsap.to(rigGroup.position, {
    y: "+=0.22",
    duration: 8,
    repeat: -1,
    yoyo: true,
    ease: "back.inOut",
    paused: true,
  });

  const joinSpinTween = gsap.to(rigGroup.rotation, {
    y: `+=${Math.PI * 0.45}`,
    duration: 5.5,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
    paused: true,
  });

  const subgroupFloatTweens = subgroups.map((group, idx) =>
    gsap.to(group.position, {
      y: subgroupBaseY[idx] + (idx % 2 === 0 ? 0.14 : -0.1),
      duration: 1.1 + idx * 0.12,
      repeat: -1,
      yoyo: true,
      ease: "elastic.out(1, 0.45)",
      delay: idx * 0.1,
      paused: true,
    }),
  );

  const killSectionTweens = () => {
    currentTweens.forEach((t) => t.kill());
    currentTweens = [];
  };

  const pauseAmbient = () => {
    heroBopTween.pause();
    joinSpinTween.pause();
    subgroupFloatTweens.forEach((t) => t.pause());
    subgroups.forEach((g, idx) => {
      g.position.y = subgroupBaseY[idx];
    });
  };

  const applyPose = (section: HomeSection, immediate = false) => {
    activeSection = section;
    onSectionChange?.(section);

    const pose = getBlochPose(section, getIsMobile());
    killSectionTweens();
    pauseAmbient();

    const duration = immediate ? 0 : 1.0;
    const ease = "power1.out";

    currentTweens = [
      gsap.to(rigGroup.position, {
        ...pose.position,
        duration,
        ease,
        onComplete: () => {
          if (activeSection === "hero") heroBopTween.play();
        },
      }),
      gsap.to(rigGroup.rotation, {
        ...pose.rotation,
        duration,
        ease,
        onComplete: () => {
          if (activeSection === "join-section") {
            joinSpinTween.play();
            subgroupFloatTweens.forEach((t) => t.play());
          }
        },
      }),
      gsap.to(rigGroup.scale, {
        ...pose.scale,
        duration,
        ease,
      }),
    ];

    if (immediate) {
      if (section === "hero") heroBopTween.play();
      if (section === "join-section") {
        joinSpinTween.play();
        subgroupFloatTweens.forEach((t) => t.play());
      }
    }
  };

  const playEntrance = () => {
    const heroPose = getBlochPose("hero", getIsMobile());
    rigGroup.position.set(heroPose.position.x, heroPose.position.y, heroPose.position.z);
    rigGroup.rotation.set(heroPose.rotation.x, heroPose.rotation.y, heroPose.rotation.z);
    rigGroup.scale.setScalar(0.001);

    gsap.to(rigGroup.scale, {
      ...heroPose.scale,
      duration: 1.5,
      ease: "elastic.out(1, 0.6)",
      onComplete: () => {
        if (activeSection === "hero") heroBopTween.play();
      },
    });

    subgroups.forEach((group, idx) => {
      group.scale.setScalar(0.01);
      gsap.to(group.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.65,
        delay: 0.12 + idx * 0.08,
        ease: "bounce.out",
      });
    });
  };

  const registerTrigger = (
    triggerSelector: string,
    targetSection: HomeSection,
    backSection: HomeSection,
    start: string,
  ) => {
    const el = document.querySelector(triggerSelector);
    if (!el) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start,
        end: "bottom bottom",
        onEnter: () => applyPose(targetSection),
        onLeaveBack: () => applyPose(backSection),
      },
    });
    if (tl.scrollTrigger) {
      triggers.push(tl.scrollTrigger);
    }
  };

  registerTrigger("#quantum-stack", "quantum-stack", "hero", "top 50%");
  registerTrigger("#highlights", "highlights", "quantum-stack", "top 70%");
  registerTrigger("#projects", "projects", "highlights", "top 70%");
  registerTrigger("#join-section", "join-section", "projects", "top 35%");

  return {
    setSection: (sec) => applyPose(sec, false),
    playEntrance,
    destroy: () => {
      killSectionTweens();
      heroBopTween.kill();
      joinSpinTween.kill();
      subgroupFloatTweens.forEach((t) => t.kill());
      triggers.forEach((st) => st.kill());
      triggers = [];
    },
  };
}
