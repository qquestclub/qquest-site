import type { Metadata } from "next";
import { SITE } from "@/content/site";

export interface OgImageDescriptor {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
  type?: string;
}

export interface PageMetadataOptions {
  title?: string;
  absoluteTitle?: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: string | OgImageDescriptor;
  keywords?: string[];
  authors?: string[];
  publishedTime?: string;
  tags?: string[];
  noIndex?: boolean;
}

/** Normalized canonical origin URL with no trailing slash. */
export function getBaseUrl(): string {
  const configured = SITE.url.trim();
  return (configured || "https://qquest-club-site.vercel.app").replace(
    /\/+$/,
    "",
  );
}

/** Resolve a root-relative path or URL into an absolute canonical URL. */
export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalizedPath = pathOrUrl.startsWith("/")
    ? pathOrUrl
    : `/${pathOrUrl}`;
  return `${getBaseUrl()}${normalizedPath}`;
}

function resolveOgImage(
  image: string | OgImageDescriptor | undefined,
  fallbackAlt: string,
): OgImageDescriptor {
  if (!image) {
    return { ...SITE.ogImage };
  }
  if (typeof image === "string") {
    return {
      url: image,
      alt: fallbackAlt,
    };
  }
  return {
    ...image,
    alt: image.alt ?? fallbackAlt,
  };
}

/**
 * Build complete route metadata with canonical URL, Open Graph, Twitter large
 * image cards, and `/og-image.png` fallback so Next.js shallow metadata merges
 * never drop inherited social tags.
 */
export function buildPageMetadata({
  title,
  absoluteTitle,
  description,
  path,
  type = "website",
  image,
  keywords,
  authors,
  publishedTime,
  tags,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const socialTitle =
    absoluteTitle ?? (title ? `${title} | ${SITE.name}` : SITE.title);
  const resolvedImage = resolveOgImage(image, socialTitle);

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    ...(authors?.length
      ? { authors: authors.map((name) => ({ name })) }
      : {}),
    alternates: {
      canonical: path,
      types: {
        "application/rss+xml": "/feed.xml",
      },
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph:
      type === "article"
        ? {
            type: "article",
            title: socialTitle,
            description,
            url: path,
            siteName: SITE.name,
            locale: "en_IN",
            images: [resolvedImage],
            ...(publishedTime ? { publishedTime } : {}),
            ...(authors?.length ? { authors } : {}),
            ...(tags?.length ? { tags } : {}),
          }
        : {
            type: "website",
            title: socialTitle,
            description,
            url: path,
            siteName: SITE.name,
            locale: "en_IN",
            images: [resolvedImage],
          },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [resolvedImage],
    },
  };
}
