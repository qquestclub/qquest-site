import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { allEvents } from "content-collections";
import { JsonLd } from "@/components/common/JsonLd";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { MarkdownBody } from "@/components/common/MarkdownBody";
import { buttonVariants } from "@/components/ui/button";
import { SITE } from "@/content/site";
import { formatEventDateIST, getEventBySlug } from "@/lib/events";
import { buildPageMetadata, getBaseUrl, toAbsoluteUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";

const ATTENDANCE_MODE_URL = {
  "in-person": "https://schema.org/OfflineEventAttendanceMode",
  online: "https://schema.org/OnlineEventAttendanceMode",
  hybrid: "https://schema.org/MixedEventAttendanceMode",
} as const;

export function generateStaticParams() {
  if (allEvents.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return allEvents.map((event) => ({ slug: event.slug }));
}
export const instant = false;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) notFound();

  return buildPageMetadata({
    title: event.title,
    description: event.summary,
    path: `/events/${event.slug}`,
    noIndex: event.isSample,
  });
}

export default async function EventDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) notFound();

  const formattedDate = formatEventDateIST(event.startsAt);
  const eventUrl = toAbsoluteUrl(`/events/${event.slug}`);
  const structuredData = event.isSample
    ? null
    : {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Event",
            name: event.title,
            description: event.summary,
            startDate: event.startsAt,
            eventAttendanceMode: ATTENDANCE_MODE_URL[event.mode],
            eventStatus: "https://schema.org/EventScheduled",
            isAccessibleForFree: true,
            url: eventUrl,
            image: [toAbsoluteUrl(SITE.ogImage.url)],
            location: {
              "@type": "Place",
              name: event.location,
            },
            organizer: {
              "@type": "Organization",
              name: SITE.name,
              url: getBaseUrl(),
            },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: toAbsoluteUrl("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Events",
                item: toAbsoluteUrl("/events"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: event.title,
                item: eventUrl,
              },
            ],
          },
        ],
      };

  return (
    <LayoutContainer width="prose" className="py-10 sm:py-14">
      {structuredData && <JsonLd data={structuredData} />}
      <Link
        href="/events"
        className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-brand-accent"
      >
        <ArrowLeft
          className="size-4 transition-transform group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        All events
      </Link>

      <header className="mt-6 border-b border-border/70 pb-8">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-border/80 bg-secondary/60 px-2.5 py-0.5 font-mono capitalize text-secondary-foreground">
            {event.mode}
          </span>
          {event.isSample && (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-amber-700 dark:text-amber-300">
              Sample
            </span>
          )}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {event.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays
              className="size-4 text-brand-accent"
              aria-hidden="true"
            />
            <time dateTime={event.startsAt}>{formattedDate}</time>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4 text-brand-accent" aria-hidden="true" />
            {event.location}
          </span>
        </div>

        <p className="mt-5 max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          {event.summary}
        </p>

        {(event.registrationUrl || event.micrositeUrl) && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {event.registrationUrl && (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "gap-2 bg-brand-accent px-5 text-brand-accent-foreground hover:bg-brand-accent-hover",
                )}
              >
                Register
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}

            {event.micrositeUrl && (
              <a
                href={event.micrositeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "gap-2 px-5 hover:border-brand-accent/50 hover:text-brand-accent",
                )}
              >
                Event website
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </header>

      <div className="mt-8 space-y-8">
        {event.sessions && event.sessions.length > 0 && (
          <section aria-labelledby="sessions-heading">
            <h2
              id="sessions-heading"
              className="mb-4 text-xl font-semibold tracking-tight text-foreground"
            >
              Sessions
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {event.sessions.map((session, idx) => (
                <div
                  key={session.title}
                  className="rounded-xl border border-border/70 bg-card/60 p-5"
                >
                  <p className="font-mono text-xs uppercase tracking-wider text-brand-accent">
                    Session {idx + 1}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-foreground">
                    {session.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {session.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {(event.isSample || event.mdx || event.html?.trim()) && (
          <section aria-label="Event details" className="space-y-4">
            {event.isSample && (
              <blockquote className="rounded-r-lg border-l-2 border-amber-500/60 bg-amber-500/5 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                <strong className="font-semibold text-foreground">
                  Placeholder.
                </strong>{" "}
                This is sample event content. Replace it with a real club event.
              </blockquote>
            )}
            <MarkdownBody html={event.html} mdx={event.mdx} />
          </section>
        )}
      </div>
    </LayoutContainer>
  );
}
