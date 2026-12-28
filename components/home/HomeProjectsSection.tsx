"use client";

import { ArrowUpRight, BookOpen, Calendar, Code2, X } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import type { HomeDigestSummary } from "@/components/home/HomeHighlightsSection";
import { SectionHeader } from "@/components/home/SectionHeader";
import { SectionWrapper } from "@/components/home/SectionWrapper";
import { Button } from "@/components/ui/button";
import { HOME_COPY } from "@/content/site";

interface WorkCardItem {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  primaryHref: string;
  primaryLabel: string;
  externalHref?: string;
  externalLabel?: string;
  previewKind: "circuit" | "digest" | "event";
  details: string[];
}

/**
 * 3-column visual work showcase mirrored from 3d-portfolio's ProjectsSection
 * with `.sp-shot` zoom previews and accessible native `<dialog>` inspection modals.
 */
export function HomeProjectsSection({
  latestDigest,
}: {
  latestDigest?: HomeDigestSummary;
}) {
  const [selected, setSelected] = React.useState<WorkCardItem | null>(null);
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  const cards: WorkCardItem[] = [
    {
      id: "bell-state",
      category: "Labs · Open Source",
      title: HOME_COPY.showcase.project.title,
      subtitle: HOME_COPY.showcase.project.card.subtitle,
      description: HOME_COPY.showcase.project.summary,
      tags: ["Qiskit 1.0", "OpenQASM", "Entanglement"],
      primaryHref: HOME_COPY.showcase.project.ctaHref,
      primaryLabel: HOME_COPY.showcase.project.ctaLabel,
      externalHref: HOME_COPY.showcase.project.repoUrl,
      externalLabel: HOME_COPY.showcase.project.repoLabel,
      previewKind: "circuit",
      details: [
        "Constructs the maximally entangled Bell pair |Φ⁺⟩ = (|00⟩ + |11⟩) / √2 using Hadamard + CNOT gates.",
        "Compares ideal statevector probabilities against shot-noise measurements on real IBM Quantum backends.",
      ],
    },
    {
      id: "cutting-qubit-digest",
      category: "Publication · Weekly",
      title: latestDigest
        ? `Cutting Qubit #${String(latestDigest.issue ?? 1).padStart(2, "0")}`
        : HOME_COPY.showcase.digest.title,
      subtitle: latestDigest?.title ?? HOME_COPY.showcase.digest.meta,
      description: latestDigest?.summary ?? HOME_COPY.showcase.digest.summary,
      tags: [
        "Primary Sources",
        "Fact-Checked",
        typeof latestDigest?.readTime === "number"
          ? `${latestDigest.readTime} min read`
          : (latestDigest?.readTime ?? "Weekly"),
      ],
      primaryHref: latestDigest
        ? `/digest/${latestDigest.slug}`
        : HOME_COPY.showcase.digest.fallbackHref,
      primaryLabel: HOME_COPY.showcase.digest.ctaLabel,
      previewKind: "digest",
      details: [
        "Every technical claim links directly to verified arXiv preprints, hardware whitepapers, or official announcements.",
        "Published with an open RSS feed and readable math/code tables for campus engineers.",
      ],
    },
    {
      id: "qff-2026-work",
      category: "Events · MIT-ADT Pune",
      title: HOME_COPY.showcase.qff.title,
      subtitle: HOME_COPY.showcase.qff.meta,
      description: HOME_COPY.showcase.qff.summary,
      tags: ["Free & Open", "Quantum 101", "Workshop"],
      primaryHref: HOME_COPY.showcase.qff.ctaHref,
      primaryLabel: HOME_COPY.showcase.qff.ctaLabel,
      externalHref: HOME_COPY.showcase.qff.card.micrositeUrl,
      externalLabel: "Event Microsite",
      previewKind: "event",
      details: [...HOME_COPY.showcase.qff.card.sessions],
    },
  ];

  const openModal = (item: WorkCardItem) => {
    setSelected(item);
    requestAnimationFrame(() => {
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
      }
    });
  };

  const closeModal = React.useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setSelected(null);
  }, []);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      closeModal();
    }
  };

  return (
    <SectionWrapper
      id="projects"
      className="mx-auto max-w-7xl px-4 py-20 md:min-h-[120vh]"
    >
      <SectionHeader
        id="projects"
        title="Featured Work"
        desc="Explore student quantum builds, peer-sourced digests, and flagship events."
        className="static mb-14 md:mb-24"
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => openModal(card)}
            className="cursor-can-hover group relative flex aspect-[3/2] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-card text-left shadow-sm transition-colors hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <CardPreviewVisual
              kind={card.previewKind}
              title={card.subtitle}
              compact
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-black via-black/75 to-transparent" />

            <div className="pointer-events-none absolute right-0 bottom-0 left-0 p-4 text-white sm:p-5">
              <span className="inline-block rounded-md bg-white/95 px-2.5 py-0.5 font-mono text-[11px] font-medium text-zinc-950">
                {card.category}
              </span>
              <h3 className="mt-2 text-lg font-semibold leading-snug">
                {card.title}
              </h3>
            </div>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        onClick={handleBackdropClick}
        onCancel={closeModal}
        data-lenis-prevent
        aria-labelledby="featured-work-modal-title"
        className="modall m-auto w-[calc(100vw-2rem)] max-w-2xl rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm"
      >
        {selected ? (
          <div className="flex max-h-[85vh] flex-col">
            <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  {selected.category}
                </p>
                <h3
                  id="featured-work-modal-title"
                  className="mt-1 text-xl font-bold tracking-tight sm:text-2xl"
                >
                  {selected.title}
                </h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {selected.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto px-6 py-5">
              <div className="overflow-hidden rounded-xl border border-border bg-muted/40">
                <div className="aspect-[16/8] w-full">
                  <CardPreviewVisual
                    kind={selected.previewKind}
                    title={selected.subtitle}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {selected.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-border bg-secondary/70 px-2.5 py-0.5 font-mono text-xs text-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-sm leading-relaxed text-foreground/90 sm:text-base">
                {selected.description}
              </p>

              <ul className="space-y-2 rounded-xl border border-border bg-muted/35 p-4 text-sm text-muted-foreground">
                {selected.details.map((line) => (
                  <li key={line} className="leading-relaxed">
                    • {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border px-6 py-4">
              <Button variant="outline" onClick={closeModal}>
                Close
              </Button>
              {selected.externalHref ? (
                <Button
                  variant="outline"
                  render={
                    <a
                      href={selected.externalHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                  nativeButton={false}
                  className="gap-1.5"
                >
                  {selected.externalLabel}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Button>
              ) : null}
              <Button
                render={<Link href={selected.primaryHref} onClick={closeModal} />}
                nativeButton={false}
                className="gap-1.5"
              >
                {selected.primaryLabel}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : null}
      </dialog>
    </SectionWrapper>
  );
}

function CardPreviewVisual({
  kind,
  title,
  compact = false,
}: {
  kind: WorkCardItem["previewKind"];
  title: string;
  compact?: boolean;
}) {
  const layoutClass = compact ? "justify-start gap-3 p-4 pb-20 sm:p-5 sm:pb-20" : "justify-start gap-4 p-5";

  if (kind === "circuit") {
    return (
      <div
        className={`sp-shot flex h-full w-full flex-col bg-zinc-950 text-zinc-100 ${layoutClass}`}
      >
        <div className="flex items-center justify-between font-mono text-[11px] text-sky-300">
          <span className="inline-flex items-center gap-1.5">
            <Code2 className="size-3.5" aria-hidden="true" />
            bell_explorer.py
          </span>
          <span>2 qubits · 2 bits</span>
        </div>
        <pre className="overflow-hidden font-mono text-[11px] leading-snug text-zinc-300 sm:text-xs">
          {HOME_COPY.showcase.project.card.snippet}
        </pre>
      </div>
    );
  }

  if (kind === "digest") {
    return (
      <div
        className={`sp-shot flex h-full w-full flex-col bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 text-slate-100 ${layoutClass}`}
      >
        <div className="flex items-center justify-between font-mono text-[11px] text-blue-300">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5" aria-hidden="true" />
            Cutting Qubit
          </span>
          <span>VERIFIED SOURCES</span>
        </div>
        <p className="line-clamp-2 font-serif text-sm italic text-slate-100/95 sm:text-base">
          “{title}”
        </p>
      </div>
    );
  }

  return (
    <div
      className={`sp-shot flex h-full w-full flex-col bg-gradient-to-br from-zinc-900 via-indigo-950 to-zinc-950 text-zinc-100 ${layoutClass}`}
    >
      <div className="flex items-center justify-between font-mono text-[11px] text-emerald-300">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="size-3.5" aria-hidden="true" />
          MIT-ADT PUNE
        </span>
        <span>3 NOV 2026</span>
      </div>
      <div className="space-y-1 font-mono text-[11px] text-zinc-300 sm:text-xs">
        <p className="truncate">01 · Quantum 101 (No Prerequisites)</p>
        <p className="truncate">02 · Hands-on Qiskit Workshop</p>
      </div>
    </div>
  );
}
