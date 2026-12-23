import { getLegacyRedirectDestination } from "./legacyRedirects";
import {
  hasPrivateArticleCopy,
  type KnowledgeCmsRecord,
  type KnowledgeCmsRecordKind,
} from "./knowledgeCms";

export const KNOWLEDGE_CMS_SEO_SCAN_SCHEMA_VERSION = 1 as const;
export const KNOWLEDGE_CMS_PUBLIC_HEALTH_PATH =
  "/api/deployment-health" as const;

export type KnowledgeCmsSeoPriority = "critical" | "high" | "medium" | "low";
export type KnowledgeCmsSeoOpportunityKind =
  | "declining_performance"
  | "low_click_through_rate"
  | "record_quality"
  | "source_freshness"
  | "striking_distance"
  | "technical";

export interface KnowledgeCmsSearchMetricRow {
  page: string;
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface KnowledgeCmsSearchMetricComparison
  extends KnowledgeCmsSearchMetricRow {
  previousClicks: number;
  previousImpressions: number;
  previousCtr: number;
  previousPosition: number;
}

export interface KnowledgeCmsSearchMetricsSummary {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  previousClicks: number;
  previousImpressions: number;
  clickChange: number | null;
  impressionChange: number | null;
}

export interface KnowledgeCmsSeoOpportunity {
  id: string;
  kind: KnowledgeCmsSeoOpportunityKind;
  priority: KnowledgeCmsSeoPriority;
  title: string;
  reason: string;
  recommendation: string;
  score: number;
  page?: string;
  query?: string;
  recordId?: string;
  recordKind?: KnowledgeCmsRecordKind;
  metrics?: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
    previousClicks?: number;
    previousImpressions?: number;
  };
}

export interface KnowledgeCmsSeoPageObservation {
  path: string;
  status: number | null;
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
  privateArticleCopy?: boolean;
  verifiedRedirect?: string;
  h1Count: number;
  internalLinkCount: number;
  errorCode?: "fetch_failed" | "invalid_content_type" | "response_too_large";
}

export type KnowledgeCmsUrlInspectionStatus =
  | "available"
  | "partial"
  | "disabled"
  | "unavailable"
  | "unconfigured";

export interface KnowledgeCmsUrlInspectionObservation {
  path: string;
  url: string;
  status: "available" | "unavailable";
  errorCode?:
    | "access_denied"
    | "invalid_configuration"
    | "quota_exceeded"
    | "request_failed"
    | "site_not_found";
  verdict?: string;
  coverageState?: string;
  robotsTxtState?: string;
  indexingState?: string;
  lastCrawlTime?: string;
  pageFetchState?: string;
  googleCanonical?: string;
  userCanonical?: string;
  crawledAs?: string;
  sitemaps: string[];
  referringUrls: string[];
  inspectionResultLink?: string;
}

export interface KnowledgeCmsSeoSiteObservation {
  robotsOk: boolean;
  sitemapOk: boolean;
  healthOk: boolean;
}

export interface KnowledgeCmsSeoIntervention {
  path: string;
  effectiveDate: string;
  evaluateAfter: string;
}

export const KNOWLEDGE_CMS_SEO_INTERVENTIONS: ReadonlyArray<KnowledgeCmsSeoIntervention> = [
  {
    path: "/",
    effectiveDate: "2026-08-10",
    evaluateAfter: "2026-08-24",
  },
  {
    path: "/contact",
    effectiveDate: "2026-08-10",
    evaluateAfter: "2026-08-24",
  },
  {
    path: "/medicare-spokane",
    effectiveDate: "2026-09-05",
    evaluateAfter: "2026-09-19",
  },
  {
    path: "/medicare-stevens-county",
    effectiveDate: "2026-09-05",
    evaluateAfter: "2026-09-19",
  },
  {
    path: "/our-team",
    effectiveDate: "2026-08-10",
    evaluateAfter: "2026-08-24",
  },
  {
    path: "/resources",
    effectiveDate: "2026-08-10",
    evaluateAfter: "2026-08-24",
  },
  {
    path: "/providence-health-plan-ending-2027-washington",
    effectiveDate: "2026-08-25",
    evaluateAfter: "2026-09-08",
  },
];

export function getKnowledgeCmsSeoObservationHolds(
  evidenceThrough?: string,
  interventions: ReadonlyArray<KnowledgeCmsSeoIntervention> =
    KNOWLEDGE_CMS_SEO_INTERVENTIONS,
): KnowledgeCmsSeoIntervention[] {
  return interventions.filter(
    (intervention) =>
      !evidenceThrough || evidenceThrough < intervention.evaluateAfter,
  );
}

export interface KnowledgeCmsSeoScanSummary {
  totalOpportunities: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  recordsAudited: number;
  pagesAudited: number;
}

function stableHash(value: string): string {
  let hash = 2_166_136_261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16_777_619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function opportunityId(
  kind: KnowledgeCmsSeoOpportunityKind,
  ...parts: Array<string | undefined>
): string {
  return `${kind}--${stableHash(parts.filter(Boolean).join("\u0000"))}`;
}

function finiteNonNegative(value: number): number {
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function finitePosition(value: number): number {
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function normalizeKnowledgeCmsSearchPage(page: string): string {
  try {
    const parsed = new URL(page);
    for (const key of Array.from(parsed.searchParams.keys())) {
      if (key.toLowerCase().startsWith("utm_")) {
        parsed.searchParams.delete(key);
      }
    }
    return parsed.toString();
  } catch {
    return page;
  }
}

function comparisonKey(
  row: Pick<KnowledgeCmsSearchMetricRow, "page" | "query">,
): string {
  return `${normalizeKnowledgeCmsSearchPage(row.page)}\u0000${row.query}`;
}

function aggregateKnowledgeCmsSearchMetricRows(
  rows: ReadonlyArray<KnowledgeCmsSearchMetricRow>,
): KnowledgeCmsSearchMetricRow[] {
  const aggregates = new Map<
    string,
    KnowledgeCmsSearchMetricRow & { weightedPosition: number }
  >();

  for (const row of rows) {
    const page = normalizeKnowledgeCmsSearchPage(row.page);
    const key = comparisonKey({ page, query: row.query });
    const clicks = finiteNonNegative(row.clicks);
    const impressions = finiteNonNegative(row.impressions);
    const position = finitePosition(row.position);
    const current = aggregates.get(key);
    if (current) {
      current.clicks += clicks;
      current.impressions += impressions;
      current.weightedPosition += position * impressions;
      continue;
    }
    aggregates.set(key, {
      page,
      query: row.query,
      clicks,
      impressions,
      ctr: 0,
      position: 0,
      weightedPosition: position * impressions,
    });
  }

  return Array.from(aggregates.values(), ({ weightedPosition, ...row }) => ({
    ...row,
    ctr: row.impressions > 0 ? row.clicks / row.impressions : 0,
    position: row.impressions > 0 ? weightedPosition / row.impressions : 0,
  }));
}

export function compareKnowledgeCmsSearchMetrics(
  currentRows: ReadonlyArray<KnowledgeCmsSearchMetricRow>,
  previousRows: ReadonlyArray<KnowledgeCmsSearchMetricRow>,
): KnowledgeCmsSearchMetricComparison[] {
  const currentAggregates = aggregateKnowledgeCmsSearchMetricRows(currentRows);
  const previousAggregates = aggregateKnowledgeCmsSearchMetricRows(previousRows);
  const previousByKey = new Map(
    previousAggregates.map((row) => [comparisonKey(row), row]),
  );

  return currentAggregates.map((row) => {
    const previous = previousByKey.get(comparisonKey(row));
    return {
      page: row.page,
      query: row.query,
      clicks: finiteNonNegative(row.clicks),
      impressions: finiteNonNegative(row.impressions),
      ctr: finiteNonNegative(row.ctr),
      position: finitePosition(row.position),
      previousClicks: finiteNonNegative(previous?.clicks ?? 0),
      previousImpressions: finiteNonNegative(previous?.impressions ?? 0),
      previousCtr: finiteNonNegative(previous?.ctr ?? 0),
      previousPosition: finitePosition(previous?.position ?? 0),
    };
  });
}

export function assignKnowledgeCmsQueryPageOwnership(
  queryComparisons: ReadonlyArray<KnowledgeCmsSearchMetricComparison>,
  pairComparisons: ReadonlyArray<KnowledgeCmsSearchMetricComparison>,
): KnowledgeCmsSearchMetricComparison[] {
  const dominantPairByQuery = new Map<
    string,
    KnowledgeCmsSearchMetricComparison
  >();

  for (const pair of pairComparisons) {
    if (!pair.page || !pair.query) continue;
    const current = dominantPairByQuery.get(pair.query);
    if (
      !current ||
      pair.impressions > current.impressions ||
      (pair.impressions === current.impressions &&
        (pair.clicks > current.clicks ||
          (pair.clicks === current.clicks &&
            pair.page.localeCompare(current.page) < 0)))
    ) {
      dominantPairByQuery.set(pair.query, pair);
    }
  }

  return queryComparisons.map((row) => ({
    ...row,
    page: dominantPairByQuery.get(row.query)?.page ?? "",
  }));
}

function percentageChange(current: number, previous: number): number | null {
  if (previous <= 0) {
    return null;
  }
  return (current - previous) / previous;
}

export function summarizeKnowledgeCmsSearchMetrics(
  comparisons: ReadonlyArray<KnowledgeCmsSearchMetricComparison>,
): KnowledgeCmsSearchMetricsSummary {
  let clicks = 0;
  let impressions = 0;
  let weightedPosition = 0;
  let previousClicks = 0;
  let previousImpressions = 0;

  for (const row of comparisons) {
    clicks += row.clicks;
    impressions += row.impressions;
    weightedPosition += row.position * row.impressions;
    previousClicks += row.previousClicks;
    previousImpressions += row.previousImpressions;
  }

  return {
    clicks,
    impressions,
    ctr: impressions > 0 ? clicks / impressions : 0,
    position: impressions > 0 ? weightedPosition / impressions : 0,
    previousClicks,
    previousImpressions,
    clickChange: percentageChange(clicks, previousClicks),
    impressionChange: percentageChange(impressions, previousImpressions),
  };
}

export function summarizeKnowledgeCmsSearchTotals(
  current: Pick<
    KnowledgeCmsSearchMetricsSummary,
    "clicks" | "impressions" | "ctr" | "position"
  >,
  previous: Pick<KnowledgeCmsSearchMetricsSummary, "clicks" | "impressions">,
): KnowledgeCmsSearchMetricsSummary {
  const clicks = finiteNonNegative(current.clicks);
  const impressions = finiteNonNegative(current.impressions);
  const previousClicks = finiteNonNegative(previous.clicks);
  const previousImpressions = finiteNonNegative(previous.impressions);
  return {
    clicks,
    impressions,
    ctr: finiteNonNegative(current.ctr),
    position: finitePosition(current.position),
    previousClicks,
    previousImpressions,
    clickChange: percentageChange(clicks, previousClicks),
    impressionChange: percentageChange(impressions, previousImpressions),
  };
}

export function knowledgeCmsSearchPagePath(page: string): string {
  try {
    const parsed = new URL(normalizeKnowledgeCmsSearchPage(page));
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return page;
  }
}

function searchImpact(row: KnowledgeCmsSearchMetricComparison): number {
  const positionFactor = Math.max(1, 21 - Math.min(row.position, 20));
  return Math.round(row.impressions * positionFactor + row.previousClicks * 25);
}

export function buildKnowledgeCmsSearchOpportunities(
  comparisons: ReadonlyArray<KnowledgeCmsSearchMetricComparison>,
  options: {
    evidenceThrough?: string;
    interventions?: ReadonlyArray<KnowledgeCmsSeoIntervention>;
  } = {},
): KnowledgeCmsSeoOpportunity[] {
  const opportunities: KnowledgeCmsSeoOpportunity[] = [];
  const interventions = options.interventions ?? KNOWLEDGE_CMS_SEO_INTERVENTIONS;
  const heldPaths = new Set(
    getKnowledgeCmsSeoObservationHolds(
      options.evidenceThrough,
      interventions,
    ).map((intervention) => intervention.path),
  );

  for (const row of comparisons) {
    const normalizedPage = normalizeKnowledgeCmsSearchPage(row.page);
    const path = knowledgeCmsSearchPagePath(normalizedPage);
    if (/\bfmo\b/i.test(row.query)) {
      continue;
    }
    if (heldPaths.has(path)) {
      continue;
    }
    const score = searchImpact(row);

    const pageAggregate = Boolean(row.page && !row.query);
    const lowCtr = pageAggregate
      ? row.impressions >= 50 &&
        row.position > 0 &&
        row.position <= 30 &&
        row.ctr < 0.01
      : row.impressions >= 50 &&
        row.position > 0 &&
        row.position <= 10 &&
        row.ctr < 0.03;
    const subject = row.query ? `“${row.query}”` : path;

    if (lowCtr) {
      opportunities.push({
        id: opportunityId("low_click_through_rate", normalizedPage, row.query),
        kind: "low_click_through_rate",
        priority:
          row.impressions >= 250 || row.position <= 10 ? "high" : "medium",
        title: `Improve the search result for ${subject}`,
        reason: `${path || "This query"} averages position ${row.position.toFixed(1)} but earns ${(row.ctr * 100).toFixed(1)}% CTR from ${Math.round(row.impressions)} impressions.`,
        recommendation:
          "Align the title and description with the query's intent, make the local value clearer, and verify that the page answers the query immediately.",
        score: score + 500,
        page: normalizedPage,
        query: row.query,
        metrics: {
          clicks: row.clicks,
          impressions: row.impressions,
          ctr: row.ctr,
          position: row.position,
          previousClicks: row.previousClicks,
          previousImpressions: row.previousImpressions,
        },
      });
    }

    if (
      row.impressions >= (pageAggregate ? 50 : 25) &&
      row.position > 4 &&
      row.position <= 20
    ) {
      opportunities.push({
        id: opportunityId("striking_distance", normalizedPage, row.query),
        kind: "striking_distance",
        priority:
          row.impressions >= 200 && row.position <= 12 ? "high" : "medium",
        title: `Move ${subject} into stronger visibility`,
        reason: `${path} averages position ${row.position.toFixed(1)} with ${Math.round(row.impressions)} impressions.`,
        recommendation:
          "Strengthen the relevant section, add useful Spokane-specific expertise, improve internal links to this page, and keep the answer focused on visitor needs.",
        score: score + 300,
        page: normalizedPage,
        query: row.query,
        metrics: {
          clicks: row.clicks,
          impressions: row.impressions,
          ctr: row.ctr,
          position: row.position,
          previousClicks: row.previousClicks,
          previousImpressions: row.previousImpressions,
        },
      });
    }

    const clicksDeclined =
      row.previousClicks >= 5 && row.clicks <= row.previousClicks * 0.7;
    const hasActionableImpressionSignal =
      row.clicks > 0 ||
      row.previousClicks > 0 ||
      (row.position > 0 && row.position <= 30) ||
      (row.previousPosition > 0 && row.previousPosition <= 30) ||
      row.previousImpressions >= 500;
    const impressionsDeclined =
      row.previousImpressions >= 100 &&
      row.impressions <= row.previousImpressions * 0.65 &&
      hasActionableImpressionSignal;
    if (clicksDeclined || impressionsDeclined) {
      opportunities.push({
        id: opportunityId("declining_performance", normalizedPage, row.query),
        kind: "declining_performance",
        priority:
          row.previousClicks >= 20 || row.previousImpressions >= 500
            ? "high"
            : "medium",
        title: `Investigate decline for ${subject}`,
        reason: `${path} changed from ${Math.round(row.previousClicks)} to ${Math.round(row.clicks)} clicks and ${Math.round(row.previousImpressions)} to ${Math.round(row.impressions)} impressions between comparison periods.`,
        recommendation:
          "Check whether search intent, competing results, page content, or technical visibility changed before editing. Preserve content that still serves visitors well.",
        score: score + 700,
        page: normalizedPage,
        query: row.query,
        metrics: {
          clicks: row.clicks,
          impressions: row.impressions,
          ctr: row.ctr,
          position: row.position,
          previousClicks: row.previousClicks,
          previousImpressions: row.previousImpressions,
        },
      });
    }
  }

  return opportunities.sort(
    (left, right) => right.score - left.score || left.title.localeCompare(right.title),
  );
}

function recordTitle(record: KnowledgeCmsRecord): string {
  return record.kind === "faq" ? record.question : record.title;
}

function daysUntil(dateOnly: string, asOf: Date): number {
  const target = Date.parse(`${dateOnly}T00:00:00.000Z`);
  const today = Date.UTC(
    asOf.getUTCFullYear(),
    asOf.getUTCMonth(),
    asOf.getUTCDate(),
  );
  if (!Number.isFinite(target)) {
    return Number.NEGATIVE_INFINITY;
  }
  return Math.floor((target - today) / 86_400_000);
}

function words(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function addRecordOpportunity(
  opportunities: KnowledgeCmsSeoOpportunity[],
  record: KnowledgeCmsRecord,
  input: Omit<
    KnowledgeCmsSeoOpportunity,
    "id" | "recordId" | "recordKind" | "score"
  > & { score: number; discriminator: string },
): void {
  opportunities.push({
    id: opportunityId(
      input.kind,
      record.kind,
      record.id,
      input.discriminator,
    ),
    kind: input.kind,
    priority: input.priority,
    title: input.title,
    reason: input.reason,
    recommendation: input.recommendation,
    score: input.score,
    recordId: record.id,
    recordKind: record.kind,
    page: record.discoverability.canonicalPath,
  });
}

export function buildKnowledgeCmsRecordOpportunities(
  records: ReadonlyArray<KnowledgeCmsRecord>,
  asOf: Date = new Date(),
): KnowledgeCmsSeoOpportunity[] {
  const opportunities: KnowledgeCmsSeoOpportunity[] = [];

  for (const record of records) {
    const title = recordTitle(record);
    const titleLength = record.discoverability.pageTitle?.length ?? 0;
    const descriptionLength = record.discoverability.description?.length ?? 0;

    if ((record.kind === "article" || record.kind === "faq") && record.sources.length === 0) {
      addRecordOpportunity(opportunities, record, {
        discriminator: "missing-sources",
        kind: "source_freshness",
        priority: "high",
        title: `Add governed sources to ${title}`,
        reason: "The record has no source that can support factual review.",
        recommendation:
          "Add a current official or first-party source before asking for editorial review.",
        score: 900,
      });
    }

    for (const source of record.sources) {
      const remaining = daysUntil(source.reviewDueAt, asOf);
      if (remaining < 0) {
        addRecordOpportunity(opportunities, record, {
          discriminator: `expired-source:${source.id}`,
          kind: "source_freshness",
          priority: record.status === "published" ? "critical" : "high",
          title: `Recheck ${source.title}`,
          reason: `The source review date for ${title} has expired.`,
          recommendation:
            "Open the source, verify that the record remains accurate, update the checked date, and record any required content change.",
          score: record.status === "published" ? 1_500 : 1_100,
        });
      } else if (remaining <= 30) {
        addRecordOpportunity(opportunities, record, {
          discriminator: `due-source:${source.id}`,
          kind: "source_freshness",
          priority: "medium",
          title: `Schedule a source review for ${source.title}`,
          reason: `The source review for ${title} is due in ${remaining} day${remaining === 1 ? "" : "s"}.`,
          recommendation:
            "Review the source before its due date so time-sensitive Medicare guidance does not become stale.",
          score: 650 + (30 - remaining),
        });
      }
    }

    if (record.review) {
      const remaining = daysUntil(record.review.reviewDueAt, asOf);
      if (remaining < 0) {
        addRecordOpportunity(opportunities, record, {
          discriminator: "expired-review",
          kind: "source_freshness",
          priority: record.status === "published" ? "critical" : "high",
          title: `Renew the editorial review for ${title}`,
          reason: "The licensed editorial review is no longer current.",
          recommendation:
            "Recheck the content against every current source and complete a new review before relying on this record for public rendering.",
          score: record.status === "published" ? 1_600 : 1_100,
        });
      } else if (remaining <= 30) {
        addRecordOpportunity(opportunities, record, {
          discriminator: "due-review",
          kind: "source_freshness",
          priority: "medium",
          title: `Plan the next review for ${title}`,
          reason: `The approved review expires in ${remaining} day${remaining === 1 ? "" : "s"}.`,
          recommendation:
            "Queue the record for source verification and editorial approval before the current review expires.",
          score: 700 + (30 - remaining),
        });
      }
    }

    if (!record.discoverability.canonicalPath && record.kind === "article") {
      addRecordOpportunity(opportunities, record, {
        discriminator: "missing-canonical",
        kind: "record_quality",
        priority: "high",
        title: `Set the intended path for ${title}`,
        reason: "The article has no future canonical path.",
        recommendation:
          "Choose one stable public path before publication or migration planning.",
        score: 950,
      });
    }

    if (titleLength === 0 || titleLength < 25 || titleLength > 65) {
      addRecordOpportunity(opportunities, record, {
        discriminator: "page-title-length",
        kind: "record_quality",
        priority: titleLength === 0 ? "high" : "medium",
        title: `Refine the search title for ${title}`,
        reason:
          titleLength === 0
            ? "No search title is set."
            : `The search title is ${titleLength} characters; it may be too vague or truncate in results.`,
        recommendation:
          "Write a specific, natural title that reflects visitor intent and the page's Spokane relevance without keyword stuffing.",
        score: titleLength === 0 ? 900 : 520,
      });
    }

    if (
      descriptionLength === 0 ||
      descriptionLength < 90 ||
      descriptionLength > 170
    ) {
      addRecordOpportunity(opportunities, record, {
        discriminator: "description-length",
        kind: "record_quality",
        priority: descriptionLength === 0 ? "high" : "medium",
        title: `Refine the search description for ${title}`,
        reason:
          descriptionLength === 0
            ? "No search description is set."
            : `The search description is ${descriptionLength} characters and may not communicate the page value clearly in results.`,
        recommendation:
          "Summarize the concrete help on the page in plain language and give searchers a truthful reason to click.",
        score: descriptionLength === 0 ? 850 : 500,
      });
    }

    if (record.searchTerms.length === 0) {
      addRecordOpportunity(opportunities, record, {
        discriminator: "missing-search-terms",
        kind: "record_quality",
        priority: "medium",
        title: `Clarify the search intent for ${title}`,
        reason: "No search terms are recorded for editorial planning.",
        recommendation:
          "Add a small set of real visitor intents; do not generate repetitive keyword variants.",
        score: 480,
      });
    }

    if (record.kind === "article") {
      const bodyWords = words(record.body);
      if (record.status === "published" && hasPrivateArticleCopy(record)) {
        addRecordOpportunity(opportunities, record, {
          discriminator: "migration-copy",
          kind: "record_quality",
          priority: "high",
          title: `Replace the private migration note for ${title}`,
          reason: "The CMS body contains an internal note. The verified backup serves visitors until a real article is approved.",
          recommendation: "Revise the article from the original guide, check the sources and submit it for editorial review.",
          score: 1_250,
        });
      } else if (bodyWords < 350) {
        addRecordOpportunity(opportunities, record, {
          discriminator: "thin-article",
          kind: "record_quality",
          priority: "high",
          title: `Build out the useful content in ${title}`,
          reason: `The CMS body contains about ${bodyWords} words and is unlikely to be a complete visitor resource.`,
          recommendation:
            "Create a complete, expert-led answer with practical next steps and original local value before CMS public cutover.",
          score: 1_000 - Math.min(bodyWords, 300),
        });
      }

      const relationshipCount = Object.values(record.relationships).reduce(
        (total, values) => total + values.length,
        0,
      );
      if (relationshipCount === 0) {
        addRecordOpportunity(opportunities, record, {
          discriminator: "missing-relationships",
          kind: "record_quality",
          priority: "medium",
          title: `Connect ${title} to the knowledge center`,
          reason: "The article has no topic, FAQ, city, agent, carrier, or existing-page relationships.",
          recommendation:
            "Link only genuinely related resources so visitors and search engines can understand the site's topic structure.",
          score: 550,
        });
      }
    }
  }

  return opportunities.sort(
    (left, right) => right.score - left.score || left.title.localeCompare(right.title),
  );
}

function technicalOpportunity(
  input: Omit<KnowledgeCmsSeoOpportunity, "id" | "kind"> & {
    discriminator: string;
  },
): KnowledgeCmsSeoOpportunity {
  const { discriminator, ...opportunity } = input;
  return {
    ...opportunity,
    id: opportunityId("technical", input.page, discriminator),
    kind: "technical",
  };
}

export function buildKnowledgeCmsTechnicalOpportunities(
  pages: ReadonlyArray<KnowledgeCmsSeoPageObservation>,
  site: KnowledgeCmsSeoSiteObservation,
  options: { expectIndexing?: boolean } = {},
): KnowledgeCmsSeoOpportunity[] {
  const opportunities: KnowledgeCmsSeoOpportunity[] = [];

  if (!site.healthOk) {
    opportunities.push(
      technicalOpportunity({
        discriminator: "health",
        priority: "critical",
        title: "Repair the public deployment health check",
        reason:
          "The public deployment-health endpoint did not return a successful response.",
        recommendation:
          `Restore ${KNOWLEDGE_CMS_PUBLIC_HEALTH_PATH} before relying on automated crawling or public rollout verification. Keep /healthz reserved for container probes.`,
        score: 2_000,
        page: KNOWLEDGE_CMS_PUBLIC_HEALTH_PATH,
      }),
    );
  }
  if (!site.sitemapOk) {
    opportunities.push(
      technicalOpportunity({
        discriminator: "sitemap",
        priority: "critical",
        title: "Repair the XML sitemap",
        reason: "The sitemap was unavailable or did not look like XML.",
        recommendation:
          "Restore a valid public sitemap and confirm it contains the canonical indexable routes.",
        score: 1_900,
        page: "/sitemap.xml",
      }),
    );
  }
  if (!site.robotsOk) {
    opportunities.push(
      technicalOpportunity({
        discriminator: "robots",
        priority: "high",
        title: "Repair robots.txt",
        reason: "The robots policy was unavailable or malformed.",
        recommendation:
          "Restore robots.txt and verify production crawling is allowed while private CMS routes remain blocked.",
        score: 1_400,
        page: "/robots.txt",
      }),
    );
  }

  const titleOwners = new Map<string, string[]>();
  const descriptionOwners = new Map<string, string[]>();
  for (const page of pages) {
    const expected = getLegacyRedirectDestination(page.path);
    if (expected) {
      // This alias is intentionally not an indexable page. Its canonical
      // destination gets the ordinary HTTP, metadata and content checks.
      if ((page.status !== 301 && page.status !== 308) || page.verifiedRedirect !== expected ||
          expected === page.path || getLegacyRedirectDestination(expected)) {
        opportunities.push(
          technicalOpportunity({
            discriminator: "legacy-redirect",
            priority: "critical",
            title: `Repair the redirect from ${page.path}`,
            reason: `Expected a direct, same-site 301 or 308 to ${expected}. Received ${page.status ?? "no response"} without a verified destination.`,
            recommendation: `Check the Location header and restore the permanent redirect to ${expected}.`,
            score: 1_800,
            page: page.path,
          }),
        );
      }
      continue;
    }

    if (page.title) {
      const key = page.title.trim().toLocaleLowerCase("en-US");
      titleOwners.set(key, [...(titleOwners.get(key) ?? []), page.path]);
    }
    if (page.description) {
      const key = page.description.trim().toLocaleLowerCase("en-US");
      descriptionOwners.set(key, [
        ...(descriptionOwners.get(key) ?? []),
        page.path,
      ]);
    }

    if (page.status !== 200) {
      opportunities.push(
        technicalOpportunity({
          discriminator: `status:${page.status ?? page.errorCode ?? "unknown"}`,
          priority: "critical",
          title: `Repair ${page.path}`,
          reason: `The canonical page returned ${page.status ?? page.errorCode ?? "no usable response"}.`,
          recommendation:
            "Restore a successful canonical response and verify that redirects, deployment routing, and page rendering are intentional.",
          score: 1_800,
          page: page.path,
        }),
      );
      continue;
    }

    if (page.privateArticleCopy) {
      opportunities.push(
        technicalOpportunity({
          discriminator: "private-article-copy",
          priority: "critical",
          title: `Restore public content at ${page.path}`,
          reason: "The page serves an internal migration note to visitors.",
          recommendation: "Restore the verified guide, replace the private note in the CMS and confirm the public page before requesting a fresh crawl.",
          score: 2_100,
          page: page.path,
        }),
      );
    }
    if (!page.title) {
      opportunities.push(
        technicalOpportunity({
          discriminator: "missing-title",
          priority: "high",
          title: `Add a rendered title to ${page.path}`,
          reason: "The public HTML has no usable title element.",
          recommendation:
            "Render one accurate page title and keep it consistent with the canonical CMS metadata.",
          score: 1_100,
          page: page.path,
        }),
      );
    }
    if (!page.description) {
      opportunities.push(
        technicalOpportunity({
          discriminator: "missing-description",
          priority: "high",
          title: `Add a rendered description to ${page.path}`,
          reason: "The public HTML has no usable meta description.",
          recommendation:
            "Render a concise, truthful description of the page's visitor value.",
          score: 1_000,
          page: page.path,
        }),
      );
    }
    if (!page.canonical) {
      opportunities.push(
        technicalOpportunity({
          discriminator: "missing-canonical",
          priority: "high",
          title: `Add a canonical URL to ${page.path}`,
          reason: "The public HTML has no canonical link.",
          recommendation:
            "Render the single preferred HTTPS URL for this content.",
          score: 1_050,
          page: page.path,
        }),
      );
    } else {
      try {
        const canonical = new URL(page.canonical);
        if (
          canonical.protocol !== "https:" ||
          canonical.username ||
          canonical.password ||
          `${canonical.pathname}${canonical.search}` !== page.path
        ) {
          opportunities.push(
            technicalOpportunity({
              discriminator: `canonical-mismatch:${page.canonical}`,
              priority: "high",
              title: `Correct the canonical URL on ${page.path}`,
              reason: "The rendered canonical does not identify this page's matching HTTPS path.",
              recommendation:
                "Render the one preferred HTTPS URL whose path exactly matches this public page.",
              score: 1_040,
              page: page.path,
            }),
          );
        }
      } catch {
        opportunities.push(
          technicalOpportunity({
            discriminator: `canonical-invalid:${page.canonical}`,
            priority: "high",
            title: `Correct the canonical URL on ${page.path}`,
            reason: "The rendered canonical is not a valid absolute URL.",
            recommendation:
              "Render one valid preferred HTTPS URL for this public page.",
            score: 1_040,
            page: page.path,
          }),
        );
      }
    }
    if (page.h1Count !== 1) {
      opportunities.push(
        technicalOpportunity({
          discriminator: `h1:${page.h1Count}`,
          priority: "medium",
          title: `Clarify the main heading on ${page.path}`,
          reason: `The page renders ${page.h1Count} H1 headings instead of one clear primary heading.`,
          recommendation:
            "Use one descriptive H1 and organize supporting sections with lower-level headings.",
          score: 650,
          page: page.path,
        }),
      );
    }
    if (
      options.expectIndexing !== false &&
      (page.robots ?? "").toLowerCase().includes("noindex")
    ) {
      opportunities.push(
        technicalOpportunity({
          discriminator: "noindex",
          priority: "critical",
          title: `Remove unintended noindex from ${page.path}`,
          reason: "The public production page instructs search engines not to index it.",
          recommendation:
            "Confirm the route is meant to be public, then remove the noindex directive without exposing private CMS routes.",
          score: 1_700,
          page: page.path,
        }),
      );
    }
  }

  for (const paths of titleOwners.values()) {
    if (paths.length > 1) {
      for (const path of paths) {
        opportunities.push(
          technicalOpportunity({
            discriminator: `duplicate-title:${paths.join("|")}`,
            priority: "medium",
            title: `Differentiate the title on ${path}`,
            reason: `The same rendered title appears on ${paths.length} audited pages.`,
            recommendation:
              "Give each page a specific title that reflects its distinct visitor purpose.",
            score: 600,
            page: path,
          }),
        );
      }
    }
  }

  for (const paths of descriptionOwners.values()) {
    if (paths.length > 1) {
      for (const path of paths) {
        opportunities.push(
          technicalOpportunity({
            discriminator: `duplicate-description:${paths.join("|")}`,
            priority: "medium",
            title: `Differentiate the description on ${path}`,
            reason: `The same rendered description appears on ${paths.length} audited pages.`,
            recommendation:
              "Describe the unique value and intent of this page instead of reusing generic metadata.",
            score: 560,
            page: path,
          }),
        );
      }
    }
  }

  return opportunities.sort(
    (left, right) => right.score - left.score || left.title.localeCompare(right.title),
  );
}

function sameCanonicalUrl(left: string, right: string): boolean {
  try {
    const leftUrl = new URL(left);
    const rightUrl = new URL(right);
    leftUrl.hash = "";
    rightUrl.hash = "";
    return leftUrl.toString() === rightUrl.toString();
  } catch {
    return false;
  }
}

export function buildKnowledgeCmsUrlInspectionOpportunities(
  observations: ReadonlyArray<KnowledgeCmsUrlInspectionObservation>,
): KnowledgeCmsSeoOpportunity[] {
  const opportunities: KnowledgeCmsSeoOpportunity[] = [];

  for (const observation of observations) {
    if (observation.status === "unavailable") {
      opportunities.push(
        technicalOpportunity({
          discriminator: `google-inspection:${observation.errorCode ?? "unavailable"}`,
          priority: "medium",
          title: `Restore Google index monitoring for ${observation.path}`,
          reason:
            "The weekly scan could not read Google's indexed-version evidence for this watched page.",
          recommendation:
            "Verify Search Console property access and quota, then rerun the scan so indexing, crawl, and canonical status are observable.",
          score: 760,
          page: observation.path,
        }),
      );
      continue;
    }

    const robotsBlocked = observation.robotsTxtState === "DISALLOWED";
    const indexingBlocked = Boolean(
      observation.indexingState?.startsWith("BLOCKED_"),
    );
    const fetchFailed = Boolean(
      observation.pageFetchState &&
        observation.pageFetchState !== "SUCCESSFUL" &&
        observation.pageFetchState !== "PAGE_FETCH_STATE_UNSPECIFIED",
    );

    if (robotsBlocked || indexingBlocked || fetchFailed) {
      const blockers = [
        robotsBlocked ? "robots.txt blocks crawling" : undefined,
        indexingBlocked
          ? `indexing is ${observation.indexingState?.toLowerCase().replaceAll("_", " ")}`
          : undefined,
        fetchFailed
          ? `Google's fetch state is ${observation.pageFetchState?.toLowerCase().replaceAll("_", " ")}`
          : undefined,
      ].filter(Boolean);
      opportunities.push(
        technicalOpportunity({
          discriminator: `google-blocked:${blockers.join("|")}`,
          priority: "critical",
          title: `Remove Google's indexing blocker from ${observation.path}`,
          reason: `Google reports that ${blockers.join(", ")}.`,
          recommendation:
            "Correct the public response or crawl directive, verify the live URL in Search Console, and request indexing after the fix is deployed.",
          score: 1_850,
          page: observation.path,
        }),
      );
      continue;
    }

    // An uncrawled URL has no declared canonical in Google's evidence yet.
    // Keep its indexing opportunity without inventing a canonical defect.
    const hasCrawlEvidence = Boolean(
      observation.lastCrawlTime ||
        observation.pageFetchState === "SUCCESSFUL" ||
        observation.verdict === "PASS",
    );
    if (
      observation.userCanonical
        ? !sameCanonicalUrl(observation.userCanonical, observation.url)
        : hasCrawlEvidence
    ) {
      opportunities.push(
        technicalOpportunity({
          discriminator: `google-user-canonical:${observation.userCanonical ?? "missing"}`,
          priority: "high",
          title: `Correct the indexed canonical signal for ${observation.path}`,
          reason: observation.userCanonical
            ? `Google read ${observation.userCanonical} as the declared canonical instead of the watched URL.`
            : "Google's indexed-version evidence does not contain a declared canonical for this page.",
          recommendation:
            "Keep the rendered canonical, sitemap URL, and internal links aligned to the exact watched HTTPS URL, then request indexing in Search Console.",
          score: 1_260,
          page: observation.path,
        }),
      );
    }

    if (observation.verdict !== "PASS") {
      opportunities.push(
        technicalOpportunity({
          discriminator: `google-index:${observation.verdict ?? "unknown"}:${observation.coverageState ?? "unknown"}`,
          priority: observation.verdict === "FAIL" ? "high" : "medium",
          title: `Get ${observation.path} into Google's index`,
          reason: `Google currently reports ${observation.coverageState ?? observation.verdict ?? "no indexed verdict"} for this watched page.`,
          recommendation:
            "Inspect the exact URL in Search Console, resolve any reported exclusion, and request indexing after confirming the live canonical page is complete.",
          score: observation.verdict === "FAIL" ? 1_300 : 850,
          page: observation.path,
        }),
      );
      continue;
    }

    if (
      !observation.googleCanonical ||
      !sameCanonicalUrl(observation.googleCanonical, observation.url)
    ) {
      opportunities.push(
        technicalOpportunity({
          discriminator: `google-selected-canonical:${observation.googleCanonical ?? "missing"}`,
          priority: "high",
          title: `Align Google's canonical for ${observation.path}`,
          reason: observation.googleCanonical
            ? `Google selected ${observation.googleCanonical} instead of the watched URL.`
            : "Google reports the page as indexed but did not return a selected canonical.",
          recommendation:
            "Remove conflicting canonical signals and strengthen internal links to the exact preferred URL before requesting another crawl.",
          score: 1_240,
          page: observation.path,
        }),
      );
    }
  }

  return opportunities.sort(
    (left, right) => right.score - left.score || left.title.localeCompare(right.title),
  );
}

export function summarizeKnowledgeCmsSeoOpportunities(
  opportunities: ReadonlyArray<KnowledgeCmsSeoOpportunity>,
  recordsAudited: number,
  pagesAudited: number,
): KnowledgeCmsSeoScanSummary {
  return {
    totalOpportunities: opportunities.length,
    critical: opportunities.filter((item) => item.priority === "critical").length,
    high: opportunities.filter((item) => item.priority === "high").length,
    medium: opportunities.filter((item) => item.priority === "medium").length,
    low: opportunities.filter((item) => item.priority === "low").length,
    recordsAudited,
    pagesAudited,
  };
}

export function sortAndLimitKnowledgeCmsSeoOpportunities(
  opportunities: ReadonlyArray<KnowledgeCmsSeoOpportunity>,
  limit = 150,
): KnowledgeCmsSeoOpportunity[] {
  const priorityWeight: Record<KnowledgeCmsSeoPriority, number> = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1,
  };
  const ranked = [...opportunities].sort(
    (left, right) =>
      priorityWeight[right.priority] - priorityWeight[left.priority] ||
      right.score - left.score ||
      left.title.localeCompare(right.title),
  );
  const seen = new Set<string>();
  return ranked
    .filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    })
    .slice(0, Math.max(1, Math.min(limit, 500)));
}
