import type { Metadata } from "next";
import { siteConfig } from "./site";
import { medigapIncrease } from "./spokaneMedigapIncrease";
import { doctorLeaving } from "./spokaneDoctorLeaving";

export const medigapGuide = { ...medigapIncrease, helpTopic: "rateNotice", published: "2026-11-29", checked: "2026-11-29" } as const;
export const doctorGuide = { ...doctorLeaving, helpTopic: "careNotice", published: "2026-11-29", checked: "2026-11-29" } as const;
export const spokaneDecisionGuides = [medigapGuide, doctorGuide] as const;

export type SpokaneDecisionGuide = (typeof spokaneDecisionGuides)[number];

export function guideMetadata(guide: SpokaneDecisionGuide): Metadata {
  const url = siteConfig.url + guide.path;
  return {
    title: guide.searchTitle,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: guide.searchTitle,
      description: guide.description,
      publishedTime: guide.published,
      url,
    },
    twitter: { card: "summary_large_image", title: guide.searchTitle, description: guide.description },
  };
}
