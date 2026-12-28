import type * as React from "react";
import { cn } from "@/lib/utils";

export interface LayoutContainerProps
  extends React.ComponentPropsWithoutRef<"div"> {
  width?: "default" | "prose" | "narrow";
}

const WIDTH_CLASSES: Record<
  NonNullable<LayoutContainerProps["width"]>,
  string
> = {
  default: "max-w-6xl px-4 sm:px-6 lg:px-8",
  narrow: "max-w-4xl px-4 sm:px-6 lg:px-8",
  prose: "max-w-[75ch] px-4 sm:px-6",
};

/**
 * Shared responsive horizontal page container keeping grids aligned and prose
 * line lengths comfortably under ~80ch.
 */
export function LayoutContainer({
  width = "default",
  className,
  children,
  ...props
}: LayoutContainerProps) {
  return (
    <div
      className={cn("mx-auto w-full", WIDTH_CLASSES[width], className)}
      {...props}
    >
      {children}
    </div>
  );
}
