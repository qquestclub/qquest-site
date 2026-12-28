"use client";

import { ArrowRight, BookOpen } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { BlurIn, BoxReveal } from "@/components/home/RevealAnimations";
import { ScrollDownIcon } from "@/components/home/ScrollDownIcon";
import { Button } from "@/components/ui/button";
import { HOME_COPY, SITE } from "@/content/site";

/**
 * Full-viewport Hero section mirrored from 3d-portfolio's HeroSection:
 * left-column typography reveals with BlurIn + BoxReveal CTA, right-side open
 * stage for the 3D Bloch sphere, and bottom scroll indicator.
 */
export function HomeHeroSection() {
  return (
    <section
      id="hero"
      className="relative mx-auto h-[calc(100dvh-4.5rem)] min-h-[600px] max-w-7xl px-4"
    >
      <div className="grid h-full md:grid-cols-2">
        <div className="flex h-full flex-col items-center justify-start pt-6 sm:pt-14 md:items-start md:pt-20 lg:pt-28 px-3 sm:px-8 md:px-12 lg:px-20">
          <div className="w-full max-w-lg text-center md:text-left">
            <BlurIn delay={0.15} immediate>
              <p className="mb-1.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {HOME_COPY.hero.meta.institution}
              </p>
            </BlurIn>

            <BlurIn delay={0.3} immediate>
              <h1 className="cursor-default text-5xl font-bold leading-[0.98] tracking-tight text-foreground sm:text-7xl md:text-8xl">
                {HOME_COPY.hero.heading}
              </h1>
            </BlurIn>

            <BlurIn delay={0.45} immediate>
              <p className="mt-2 font-serif text-lg italic text-foreground/85 sm:mt-3 sm:text-2xl">
                {HOME_COPY.hero.tagline}
              </p>
            </BlurIn>

            <BlurIn delay={0.6} immediate>
              <p className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-muted-foreground sm:mt-4 sm:text-base md:mx-0">
                {HOME_COPY.hero.description}
              </p>
            </BlurIn>
          </div>

          <div className="mt-4 flex flex-col items-center gap-2.5 sm:mt-7 sm:flex-row sm:gap-3 md:items-start">
            <BoxReveal immediate delay={0.9} width="fit-content">
              <Button
                size="lg"
                render={<Link href={HOME_COPY.hero.primaryCta.href} />}
                nativeButton={false}
                className="cursor-can-hover gap-2 px-6 font-medium"
              >
                {HOME_COPY.hero.primaryCta.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </BoxReveal>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="lg"
                render={<Link href="/join" />}
                nativeButton={false}
                className="cursor-can-hover"
              >
                Join Club
              </Button>
              <Button
                variant="outline"
                size="icon-lg"
                render={
                  <Link href="/digest" aria-label="Read Cutting Qubit Digest" />
                }
                nativeButton={false}
                className="cursor-can-hover"
              >
                <BookOpen className="size-4" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon-lg"
                render={
                  <a
                    href={SITE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="QQuest GitHub Organization"
                  />
                }
                nativeButton={false}
                className="cursor-can-hover"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                  aria-hidden="true"
                >
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
              </Button>
            </div>
          </div>
        </div>

        <div className="hidden md:block" aria-hidden="true" />
      </div>

      <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 sm:bottom-6">
        <ScrollDownIcon />
      </div>
    </section>
  );
}
