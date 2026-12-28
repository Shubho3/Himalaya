import type { Metadata } from "next";
import { loadSiteContent } from "@/content/load";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://shubho3.github.io/Himalaya/";

interface PageMetadataInput {
  title?: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
}

export function getSiteUrl(): string {
  return SITE_URL;
}

export function buildMetadata({
  title,
  description,
  path = "/",
  noIndex = false,
}: PageMetadataInput = {}): Metadata {
  const content = loadSiteContent();
  const resolvedTitle = title ?? content.seo.title ?? content.brand.name;
  const resolvedDescription = description ?? content.seo.description;
  const base = new URL(SITE_URL);
  const canonicalUrl = new URL(path.replace(/^\/+/, ""), base.href.endsWith("/") ? base.href : `${base.href}/`).toString();

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    metadataBase: base,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url: canonicalUrl,
      siteName: content.brand.name,
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
