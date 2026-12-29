import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { buttonVariants } from "@/components/ui/button";
import { NOT_FOUND_COPY } from "@/content/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: NOT_FOUND_COPY.title,
  description: NOT_FOUND_COPY.description,
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <LayoutContainer width="prose" className="py-20 sm:py-28">
      <article>
        <p
          className="font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground"
          aria-hidden="true"
        >
          {NOT_FOUND_COPY.code}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {NOT_FOUND_COPY.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          {NOT_FOUND_COPY.description}
        </p>
        <div className="mt-8">
          <Link
            href={NOT_FOUND_COPY.ctaHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "gap-2 px-4",
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {NOT_FOUND_COPY.ctaLabel}
          </Link>
        </div>
      </article>
    </LayoutContainer>
  );
}
