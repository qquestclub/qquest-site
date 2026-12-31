import { allEvents, type Event } from "content-collections";

export type EventListItem = Pick<
  Event,
  | "slug"
  | "title"
  | "startsAt"
  | "mode"
  | "location"
  | "summary"
  | "registrationUrl"
  | "micrositeUrl"
  | "sessions"
  | "isSample"
>;

export type HomeEventSummary = Pick<
  Event,
  | "slug"
  | "title"
  | "startsAt"
  | "mode"
  | "location"
  | "summary"
  | "micrositeUrl"
  | "sessions"
>;

const istDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

const istLongDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const istShortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

function parseTimestamp(iso: string): number {
  const ms = new Date(iso).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

/** Format an ISO 8601 timestamp deterministically in IST (Asia/Kolkata). */
export function formatEventDateIST(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const formatted = istDateTimeFormatter
    .format(date)
    .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());
  return `${formatted} IST`;
}

/** Format a compact uppercase IST date (e.g. "3 NOV 2026"). */
export function formatEventShortDateIST(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return istShortDateFormatter.format(date).toUpperCase();
}

/** Format event date and mode for home showcase metadata badges. */
export function formatEventMetaIST(
  startsAt: string,
  mode: Event["mode"],
): string {
  const date = new Date(startsAt);
  const dateLabel = Number.isNaN(date.getTime())
    ? startsAt
    : istLongDateFormatter.format(date).toUpperCase();
  return `${dateLabel} · ${mode.toUpperCase()}`;
}

/** Project a compiled Event document down to client-safe listing fields. */
export function toEventListItem(event: Event): EventListItem {
  return {
    slug: event.slug,
    title: event.title,
    startsAt: event.startsAt,
    mode: event.mode,
    location: event.location,
    summary: event.summary,
    registrationUrl: event.registrationUrl,
    micrositeUrl: event.micrositeUrl,
    sessions: event.sessions,
    isSample: event.isSample,
  };
}

/** Look up an event by its route slug. */
export function getEventBySlug(slug: string): Event | undefined {
  return allEvents.find((item) => item.slug === slug);
}

/**
 * Partition events into upcoming (>= now) and past (< now).
 * Accepts an explicit `now` timestamp so callers under `cacheComponents` can
 * read current time inside a `<Suspense>` boundary without module-level nondeterminism.
 */
export function splitEventsByDate(now: Date): {
  upcoming: EventListItem[];
  past: EventListItem[];
} {
  const nowMs = now.getTime();
  const upcoming: EventListItem[] = [];
  const past: EventListItem[] = [];

  for (const item of allEvents) {
    const startMs = parseTimestamp(item.startsAt);
    if (startMs >= nowMs) {
      upcoming.push(toEventListItem(item));
    } else {
      past.push(toEventListItem(item));
    }
  }

  return {
    upcoming: upcoming.toSorted(
      (a, b) => parseTimestamp(a.startsAt) - parseTimestamp(b.startsAt),
    ),
    past: past.toSorted(
      (a, b) => parseTimestamp(b.startsAt) - parseTimestamp(a.startsAt),
    ),
  };
}

/**
 * Pick the featured event for the Home page deterministically (preferring real
 * events over samples, sorted newest first by start timestamp).
 */
export function getFeaturedEventSummary(): HomeEventSummary | undefined {
  if (allEvents.length === 0) return undefined;
  const nonSample = allEvents.filter((event) => !event.isSample);
  const pool = nonSample.length > 0 ? nonSample : allEvents;
  const [featured] = pool.toSorted(
    (a, b) => parseTimestamp(b.startsAt) - parseTimestamp(a.startsAt),
  );
  if (!featured) return undefined;

  return {
    slug: featured.slug,
    title: featured.title,
    startsAt: featured.startsAt,
    mode: featured.mode,
    location: featured.location,
    summary: featured.summary,
    micrositeUrl: featured.micrositeUrl,
    sessions: featured.sessions,
  };
}
