"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
} from "lucide-react";
import { motion } from "motion/react";
import { buttonVariants } from "@/components/ui/button";
import { formatEventDateIST, type EventListItem } from "@/lib/events";
import { usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

function EventCard({
  event,
  isUpcoming,
  index,
  reducedMotion,
}: {
  event: EventListItem;
  isUpcoming: boolean;
  index: number;
  reducedMotion: boolean;
}) {
  const formattedDate = formatEventDateIST(event.startsAt);

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0.92, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.4,
        delay: reducedMotion ? 0 : Math.min(index * 0.08, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative pl-6 sm:pl-8"
    >
      {/* Timeline marker adapted from ExperienceCard */}
      <span
        aria-hidden="true"
        className="absolute top-6 left-0 flex size-3 -translate-x-1/2 items-center justify-center"
      >
        {isUpcoming && !reducedMotion && (
          <span className="absolute inset-0 rounded-full bg-emerald-500/60 motion-safe:animate-ping" />
        )}
        <span
          className={cn(
            "relative size-2.5 rounded-full",
            isUpcoming
              ? "bg-emerald-500"
              : "border border-muted-foreground/50 bg-card",
          )}
        />
      </span>

      <article
        className={cn(
          "group rounded-2xl border border-border/70 bg-card/60 p-6 transition-all duration-300",
          "hover:-translate-y-0.5 hover:border-brand-accent/45 hover:bg-card hover:shadow-md",
        )}
      >
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono font-medium uppercase tracking-wider",
              isUpcoming
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-border bg-secondary/60 text-muted-foreground",
            )}
          >
            {isUpcoming ? "Upcoming" : "Past"}
          </span>

          <span className="rounded-full border border-border/80 bg-secondary/60 px-2.5 py-0.5 font-mono text-secondary-foreground capitalize">
            {event.mode}
          </span>

          {event.isSample && (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-amber-700 dark:text-amber-300">
              Sample
            </span>
          )}
        </div>

        <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          <Link
            href={`/events/${event.slug}`}
            className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            {event.title}
          </Link>
        </h3>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-brand-accent" aria-hidden="true" />
            <time dateTime={event.startsAt}>{formattedDate}</time>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3.5 text-brand-accent" aria-hidden="true" />
            {event.location}
          </span>
        </div>

        <p className="mt-3 max-w-[75ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
          {event.summary}
        </p>

        {event.sessions && event.sessions.length > 0 && (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {event.sessions.map((session) => (
              <li
                key={session.title}
                className="rounded-lg border border-border/60 bg-background/60 px-3.5 py-2.5 text-xs sm:text-sm"
              >
                <p className="font-medium text-foreground">{session.title}</p>
                <p className="mt-0.5 text-muted-foreground">{session.detail}</p>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href={`/events/${event.slug}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5 border-border/80 hover:border-brand-accent/50 hover:text-brand-accent",
            )}
          >
            Event details
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>

          {event.registrationUrl && (
            <a
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "gap-1.5 bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent-hover",
              )}
            >
              Register
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          )}

          {event.micrositeUrl && (
            <a
              href={event.micrositeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "gap-1.5 text-muted-foreground hover:text-brand-accent",
              )}
            >
              Event website
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </article>
    </motion.div>
  );
}

export function EventsList({
  upcoming,
  past,
}: {
  upcoming: EventListItem[];
  past: EventListItem[];
}) {
  const { reducedMotion } = usePerfProfile();

  return (
    <div className="space-y-14">
      <section aria-labelledby="upcoming-events-heading">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2
            id="upcoming-events-heading"
            className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            Upcoming
          </h2>
          <span className="font-mono text-xs text-muted-foreground">
            {upcoming.length} {upcoming.length === 1 ? "event" : "events"}
          </span>
        </div>

        {upcoming.length === 0 ? (
          <div className="rounded-2xl border border-border/70 bg-card/40 px-6 py-10 text-sm text-muted-foreground">
            No upcoming events are scheduled right now. Check back soon or{" "}
            <Link
              href="/join"
              className="font-medium text-brand-accent underline underline-offset-4"
            >
              join the club
            </Link>{" "}
            to hear when the next session opens.
          </div>
        ) : (
          <div className="relative ml-1.5 space-y-6 border-l border-border/80">
            {upcoming.map((event, index) => (
              <EventCard
                key={event.slug}
                event={event}
                isUpcoming={true}
                index={index}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="past-events-heading">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2
            id="past-events-heading"
            className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            Past
          </h2>
          <span className="font-mono text-xs text-muted-foreground">
            {past.length} {past.length === 1 ? "event" : "events"}
          </span>
        </div>

        {past.length === 0 ? (
          <div className="rounded-2xl border border-border/70 bg-card/40 px-6 py-10 text-sm text-muted-foreground">
            No past events recorded yet.
          </div>
        ) : (
          <div className="relative ml-1.5 space-y-6 border-l border-border/80">
            {past.map((event, index) => (
              <EventCard
                key={event.slug}
                event={event}
                isUpcoming={false}
                index={index}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
