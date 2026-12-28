export type EventMode = "in-person" | "online" | "hybrid";

export interface EventSession {
  title: string;
  detail: string;
}

export interface EventItem {
  slug: string;
  title: string;
  startsAt: string;
  mode: EventMode;
  location: string;
  summary: string;
  registrationUrl?: string;
  micrositeUrl?: string;
  sessions?: EventSession[];
  body: string[];
  isSample: boolean;
}

export const events: EventItem[] = [
  {
    slug: "qff-2026",
    title: "Qiskit Fall Fest 2026 at MIT-ADT",
    startsAt: "2026-11-03T09:30:00+05:30",
    mode: "in-person",
    location: "MIT Art, Design and Technology University, Pune",
    summary:
      "A one-day quantum computing event with two sessions, Quantum 101 and Hands-on with Qiskit, on real IBM quantum hardware.",
    registrationUrl: "https://qff-2026-site.vercel.app/register",
    micrositeUrl: "https://qff-2026-site.vercel.app/",
    sessions: [
      {
        title: "Quantum 101",
        detail: "A talk, no prerequisites.",
      },
      {
        title: "Hands-on with Qiskit",
        detail: "A workshop, bring a laptop and know basic Python.",
      },
    ],
    body: [
      "Qiskit Fall Fest is a series of student-run quantum computing events supported by IBM, held each fall at universities worldwide. This edition is organised by QQuest and is open to students from any college.",
      "Two sessions: Quantum 101 (a talk, no prerequisites) and Hands-on with Qiskit (a workshop, bring a laptop and know basic Python).",
      "Full schedule, FAQ and checklist are on the event site.",
    ],
    isSample: false,
  },
  {
    slug: "sample-past-workshop",
    title: "Sample past workshop",
    startsAt: "2026-08-20T16:00:00+05:30",
    mode: "in-person",
    location: "MIT-ADT campus, Pune",
    summary:
      "A sample past event so the Events page can show an upcoming and a past section. Replace it with a real event.",
    body: [
      "This is sample content. Delete it in task M1-EVT-01 once there are real past events.",
    ],
    isSample: true,
  },
];

const istDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

/** Format an ISO 8601 timestamp deterministically in IST (Asia/Kolkata). */
export function formatEventDateIST(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const formatted = istDateTimeFormatter
    .format(date)
    .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());
  return `${formatted} IST`;
}

/** Look up an event by its route slug. */
export function getEventBySlug(slug: string): EventItem | undefined {
  return events.find((item) => item.slug === slug);
}

/**
 * Partition events into upcoming (>= now) and past (< now).
 * Accepts an explicit `now` timestamp so callers under `cacheComponents` can
 * read current time inside a `<Suspense>` boundary without module-level nondeterminism.
 */
export function splitEventsByDate(now: Date): {
  upcoming: EventItem[];
  past: EventItem[];
} {
  const nowMs = now.getTime();
  const upcoming: EventItem[] = [];
  const past: EventItem[] = [];

  for (const item of events) {
    const startMs = new Date(item.startsAt).getTime();
    if (startMs >= nowMs) {
      upcoming.push(item);
    } else {
      past.push(item);
    }
  }

  upcoming.sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
  );
  past.sort(
    (a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime(),
  );

  return { upcoming, past };
}
