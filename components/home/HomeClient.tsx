"use client";

import * as React from "react";
import { BlochBackground } from "@/components/home/BlochBackground";
import { ElasticCursor } from "@/components/home/ElasticCursor";
import { HomeHeroSection } from "@/components/home/HomeHeroSection";
import {
  type HomeDigestSummary,
  HomeHighlightsSection,
} from "@/components/home/HomeHighlightsSection";
import { HomeJoinSection } from "@/components/home/HomeJoinSection";
import { HomeProjectsSection } from "@/components/home/HomeProjectsSection";
import { HomeQuantumSection } from "@/components/home/HomeQuantumSection";
import { MotionNudge } from "@/components/home/MotionNudge";
import { Particles } from "@/components/home/Particles";
import { Preloader } from "@/components/home/Preloader";
import { SmoothScroll } from "@/components/home/SmoothScroll";

/**
 * Full 3d-portfolio-structured Home experience scoped strictly to `/`,
 * layering fixed 3D Bloch sphere choreography behind QQuest's 5 scroll sections.
 */
export function HomeClient({
  latestDigest,
}: {
  latestDigest?: HomeDigestSummary;
}) {
  return (
    <Preloader>
      <SmoothScroll>
        <Particles />
        <BlochBackground />

        <div
          id="home-scroll-root"
          className="canvas-overlay-mode relative z-10 overflow-x-clip"
        >
          <HomeHeroSection />
          <HomeQuantumSection />
          <HomeHighlightsSection latestDigest={latestDigest} />
          <HomeProjectsSection latestDigest={latestDigest} />
          <HomeJoinSection />
        </div>

        <ElasticCursor />
        <MotionNudge />
      </SmoothScroll>
    </Preloader>
  );
}
