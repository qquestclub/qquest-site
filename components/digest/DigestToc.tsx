"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface DigestTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

interface DigestTocProps {
  items: DigestTocItem[];
  variant: "inline" | "sidebar";
}

const HEADING_OFFSET_PX = 128;

/**
 * Renders the digest "On this page" table of contents as either a compact
 * inline card on smaller viewports or an independently scrollable sticky
 * desktop sidebar with active-heading scrollspy tracking.
 */
export function DigestToc({ items, variant }: DigestTocProps) {
  const [activeId, setActiveId] = React.useState<string | null>(
    items[0]?.id ?? null,
  );
  const scrollerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (items.length === 0) return;

    const headingElements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (headingElements.length === 0) return;

    const computeActiveHeading = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      const nextId = atBottom
        ? headingElements[headingElements.length - 1].id
        : (() => {
            let current = headingElements[0].id;
            for (const heading of headingElements) {
              if (heading.getBoundingClientRect().top <= HEADING_OFFSET_PX) {
                current = heading.id;
              } else {
                break;
              }
            }
            return current;
          })();
      setActiveId((prev) => (prev === nextId ? prev : nextId));
    };

    computeActiveHeading();

    const observer = new IntersectionObserver(computeActiveHeading, {
      rootMargin: `-${HEADING_OFFSET_PX}px 0px -60% 0px`,
      threshold: [0, 1],
    });

    for (const heading of headingElements) {
      observer.observe(heading);
    }

    window.addEventListener("scroll", computeActiveHeading, { passive: true });
    window.addEventListener("resize", computeActiveHeading, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", computeActiveHeading);
      window.removeEventListener("resize", computeActiveHeading);
    };
  }, [items]);

  React.useEffect(() => {
    if (variant !== "sidebar" || !activeId) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const activeLink = scroller.querySelector<HTMLElement>(
      `a[href="#${CSS.escape(activeId)}"]`,
    );
    if (!activeLink) return;

    // Keep the active item visible inside the TOC container without scrolling the page.
    const linkRect = activeLink.getBoundingClientRect();
    const scrollerRect = scroller.getBoundingClientRect();
    const linkTop = linkRect.top - scrollerRect.top + scroller.scrollTop;
    const linkBottom = linkTop + linkRect.height;
    const viewTop = scroller.scrollTop;
    const viewBottom = viewTop + scroller.clientHeight;
    const padding = 16;

    if (linkTop < viewTop + padding) {
      scroller.scrollTo({
        top: Math.max(0, linkTop - padding),
        behavior: "smooth",
      });
    } else if (linkBottom > viewBottom - padding) {
      scroller.scrollTo({
        top: linkBottom - scroller.clientHeight + padding,
        behavior: "smooth",
      });
    }
  }, [activeId, variant]);

  if (items.length === 0) return null;

  if (variant === "inline") {
    return (
      <nav
        aria-label="On this page"
        className="rounded-xl border border-border/70 bg-card/50 p-5"
      >
        <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          On this page
        </p>
        <ul className="space-y-1.5 text-sm">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id} className={item.level === 3 ? "pl-3.5" : ""}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "inline-block text-muted-foreground transition-colors hover:text-brand-accent hover:underline underline-offset-4",
                    item.level === 3 && "text-xs",
                    isActive && "font-medium text-brand-accent",
                  )}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <div className="rounded-xl border border-border/70 bg-card/50 p-4">
      <p className="mb-3 px-2 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        On this page
      </p>
      <div
        ref={scrollerRef}
        tabIndex={0}
        role="region"
        aria-label="Table of contents links"
        className="toc-scroller relative max-h-[calc(100dvh-10.5rem)] pr-1 focus-visible:rounded-md"
      >
        <nav aria-label="On this page">
          <ul className="space-y-1 border-l border-border/60 text-sm">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setActiveId(item.id)}
                    data-active={isActive ? "true" : undefined}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "toc-link -ml-px block rounded-r-md border-l-2 border-transparent py-1.5 pr-2.5 leading-snug text-muted-foreground transition-colors hover:border-border hover:text-foreground",
                      item.level === 3 ? "pl-5 text-xs" : "pl-3",
                    )}
                  >
                    {item.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
