"use client";

import Link from "next/link";
import * as React from "react";
import { BoxReveal } from "@/components/home/RevealAnimations";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  id: string;
  title: string | React.ReactNode;
  desc?: string;
  className?: string;
}

/**
 * Sticky section heading paired with the sliding BoxReveal accent wipe
 * matching 3d-portfolio's section headers.
 */
export function SectionHeader({
  id,
  title,
  desc,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("top-[76px] sticky mb-44 md:mb-96", className)}>
      <Link href={`#${id}`} className="inline-block w-full focus-visible:outline-none group">
        <BoxReveal width="100%">
          <h2 className="text-4xl text-center md:text-7xl font-bold tracking-tight text-foreground group-hover:opacity-90 transition-opacity">
            {title}
          </h2>
        </BoxReveal>
      </Link>
      {desc ? (
        <p className="mx-auto mt-3 max-w-3xl text-center text-sm sm:text-base font-normal text-muted-foreground line-clamp-4 px-2">
          {desc}
        </p>
      ) : null}
    </div>
  );
}
