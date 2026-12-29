import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { EventsList } from "@/components/event/EventsList";
import { splitEventsByDate } from "@/content/dummy/event";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Events",
  description:
    "Upcoming and past quantum computing talks, workshops, and Qiskit Fall Fest events by QQuest at MIT-ADT University, Pune.",
  path: "/events",
  keywords: ["Qiskit Fall Fest", "Quantum Workshops", "MIT-ADT Pune Events"],
});

async function ClassifiedEvents() {
  await io();
  const { upcoming, past } = splitEventsByDate(new Date());
  return <EventsList upcoming={upcoming} past={past} />;
}

function EventsFallback() {
  return (
    <div aria-busy="true" aria-label="Loading events" className="space-y-8">
      <div className="h-44 w-full rounded-2xl border border-border/60 bg-muted/30" />
      <div className="h-36 w-full rounded-2xl border border-border/60 bg-muted/20" />
    </div>
  );
}

export default function EventsPage() {
  return (
    <LayoutContainer className="py-10 sm:py-14">
      <header className="mb-10 space-y-3 border-b border-border/60 pb-8">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-brand-accent" aria-hidden="true" />
          <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-brand-accent">
            Talks &amp; Workshops
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Events
        </h1>
        <p className="max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          Workshops, introductory talks, and hands-on Qiskit sessions hosted by
          QQuest at MIT-ADT University, Pune.
        </p>
      </header>

      <Suspense fallback={<EventsFallback />}>
        <ClassifiedEvents />
      </Suspense>
    </LayoutContainer>
  );
}
