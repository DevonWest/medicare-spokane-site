import "server-only";

import type {
  KnowledgeCmsRecord,
} from "./knowledgeCms";
import {
  KNOWLEDGE_CMS_PUBLIC_HEALTH_PATH,
  type KnowledgeCmsSeoPageObservation,
  type KnowledgeCmsSeoSiteObservation,
} from "./knowledgeCmsSeo";
import { containsMigrationNote } from "./knowledgeCmsContentGuard.mjs";
import { getLegacyRedirectDestination } from "./legacyRedirects";
import { publicMonitoringPaths } from "./publicMonitoringPaths";
import { env } from "./runtimeValues";

/*
 * Public monitoring intentionally uses a different path from Cloud Run's
 * internal liveness probe. Google's edge can intercept the conventional
 * /healthz path, while /api/deployment-health reaches the application and
 * exposes the same revision-bound payload.
 */
const MAX_CRAWL_PAGES = 100;
const PAGE_BATCH_SIZE = 12;
const MAX_HTML_BYTES = 2_000_000;
const REQUEST_TIMEOUT_MS = 12_000;
const CRAWLER_USER_AGENT = "MedicareInSpokane-SEO-Monitor/1.0";

type CrawlerFetch = typeof fetch;

export interface KnowledgeCmsSeoCrawlResult {
  origin: string;
  pages: KnowledgeCmsSeoPageObservation[];
  site: KnowledgeCmsSeoSiteObservation;
}

export interface CrawlKnowledgeCmsSiteOptions {
  fetcher?: CrawlerFetch;
  monitoringPaths?: ReadonlyArray<string>;
  origin?: string;
  pageLimit?: number;
}

function resolveOrigin(value: string | undefined): URL {
  const configured = value?.trim();
  if (!configured) {
    throw new Error("NEXT_PUBLIC_SITE_URL is required for the SEO crawler.");
  }

  const parsed = new URL(configured);
  const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  if (
    (parsed.protocol !== "https:" && !(isLocal && parsed.protocol === "http:")) ||
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a bare HTTPS origin.");
  }
  return parsed;
}

function configuredPageLimit(value: number | undefined): number {
  if (!Number.isInteger(value) || !value || value < 1) {
    return MAX_CRAWL_PAGES;
  }
  return Math.min(value, MAX_CRAWL_PAGES);
}

function isSafePublicPath(path: string): boolean {
  return (
    /^\/(?!\/)[A-Za-z0-9/_-]*$/.test(path) &&
    !path.includes("..")
  );
}

function canonicalPaths(
  records: ReadonlyArray<KnowledgeCmsRecord>,
  monitoringPaths: ReadonlyArray<string>,
  limit: number,
): string[] {
  const recordPaths = new Set<string>();
  for (const record of records) {
    const path = record.discoverability.canonicalPath;
    if (
      path &&
      isSafePublicPath(path) &&
      record.relationships.existingPaths.includes(path)
    ) {
      recordPaths.add(path);
    }
  }

  // Schedule destinations from the checked-in registry only, never a response header.
  const watched = new Set(monitoringPaths.filter(isSafePublicPath));
  for (const path of [...recordPaths, ...watched]) {
    const target = getLegacyRedirectDestination(path);
    if (target && isSafePublicPath(target)) watched.add(target);
  }
  const governedPaths = [...recordPaths].sort();
  const supplementaryPaths = [...watched]
    .filter((path) => !recordPaths.has(path))
    .sort();
  const supplementaryBudget = Math.min(supplementaryPaths.length, limit);
  const governedBudget = limit - supplementaryBudget;

  return [
    ...governedPaths.slice(0, governedBudget),
    ...supplementaryPaths.slice(0, supplementaryBudget),
  ];
}

function decodeHtml(value: string): string {
  return value
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function attribute(tag: string, name: string): string | undefined {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = tag.match(
    new RegExp(
      `(?:^|\\s)${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
      "i",
    ),
  );
  return decodeHtml(match?.[1] ?? match?.[2] ?? match?.[3] ?? "") || undefined;
}

function metaContent(html: string, key: "description" | "robots"): string | undefined {
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = match[0];
    if (attribute(tag, "name")?.toLowerCase() === key) {
      return attribute(tag, "content");
    }
  }
  return undefined;
}

function canonicalHref(html: string): string | undefined {
  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = match[0];
    const rel = attribute(tag, "rel")?.toLowerCase().split(/\s+/) ?? [];
    if (rel.includes("canonical")) {
      return attribute(tag, "href");
    }
  }
  return undefined;
}

export function inspectKnowledgeCmsSeoHtml(
  path: string,
  status: number,
  html: string,
  origin: string,
): KnowledgeCmsSeoPageObservation {
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const internalLinks = new Set<string>();
  for (const match of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attribute(match[0], "href");
    if (!href) continue;
    try {
      const url = new URL(href, origin);
      if (url.origin === origin) {
        internalLinks.add(`${url.pathname}${url.search}`);
      }
    } catch {
      // Malformed links are ignored here; other site checks can report them.
    }
  }

  return {
    path,
    status,
    ...(titleMatch?.[1] ? { title: decodeHtml(titleMatch[1].replace(/<[^>]+>/g, "")) } : {}),
    ...(metaContent(html, "description")
      ? { description: metaContent(html, "description") }
      : {}),
    ...(canonicalHref(html) ? { canonical: canonicalHref(html) } : {}),
    ...(metaContent(html, "robots") ? { robots: metaContent(html, "robots") } : {}),
    ...(containsMigrationNote(html) ? { privateArticleCopy: true } : {}),
    h1Count: [...html.matchAll(/<h1\b[^>]*>/gi)].length,
    internalLinkCount: internalLinks.size,
  };
}

async function boundedFetch(
  fetcher: CrawlerFetch,
  url: URL,
  accept: string,
): Promise<Response> {
  return fetcher(url, {
    cache: "no-store",
    headers: {
      accept,
      "user-agent": CRAWLER_USER_AGENT,
    },
    redirect: "manual",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

async function crawlPage(
  fetcher: CrawlerFetch,
  origin: URL,
  path: string,
): Promise<KnowledgeCmsSeoPageObservation> {
  try {
    const response = await boundedFetch(fetcher, new URL(path, origin), "text/html");
    const expected = getLegacyRedirectDestination(path);
    if (expected) {
      const location = response.headers.get("location");
      // Never store an arbitrary Location value or follow it. The registry contains
      // root-relative paths, and the production proxy can also emit absolute URLs.
      const matched = (response.status === 301 || response.status === 308) &&
        isSafePublicPath(expected) && expected !== path &&
        (location === expected || location === new URL(expected, origin).href);
      return {
        path,
        status: response.status,
        ...(matched ? { verifiedRedirect: expected } : {}),
        h1Count: 0,
        internalLinkCount: 0,
      };
    }
    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    if (!contentType.includes("text/html")) {
      return {
        path,
        status: response.status,
        h1Count: 0,
        internalLinkCount: 0,
        errorCode: "invalid_content_type",
      };
    }
    const contentLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_HTML_BYTES) {
      return {
        path,
        status: response.status,
        h1Count: 0,
        internalLinkCount: 0,
        errorCode: "response_too_large",
      };
    }
    const html = await response.text();
    if (new TextEncoder().encode(html).byteLength > MAX_HTML_BYTES) {
      return {
        path,
        status: response.status,
        h1Count: 0,
        internalLinkCount: 0,
        errorCode: "response_too_large",
      };
    }
    return inspectKnowledgeCmsSeoHtml(path, response.status, html, origin.origin);
  } catch {
    return {
      path,
      status: null,
      h1Count: 0,
      internalLinkCount: 0,
      errorCode: "fetch_failed",
    };
  }
}

async function crawlPages(fetcher: CrawlerFetch, origin: URL, paths: string[]) {
  const pages: KnowledgeCmsSeoPageObservation[] = [];
  for (let i = 0; i < paths.length; i += PAGE_BATCH_SIZE) {
    const batch = paths.slice(i, i + PAGE_BATCH_SIZE);
    pages.push(...await Promise.all(batch.map((path) => crawlPage(fetcher, origin, path))));
  }
  return pages;
}

async function checkSiteResource(
  fetcher: CrawlerFetch,
  origin: URL,
  path: string,
  expected: RegExp,
  accept: string,
): Promise<boolean> {
  try {
    const response = await boundedFetch(fetcher, new URL(path, origin), accept);
    if (response.status !== 200) return false;
    const body = (await response.text()).slice(0, 250_000);
    return expected.test(body);
  } catch {
    return false;
  }
}

export async function crawlKnowledgeCmsSite(
  records: ReadonlyArray<KnowledgeCmsRecord>,
  options: CrawlKnowledgeCmsSiteOptions = {},
): Promise<KnowledgeCmsSeoCrawlResult> {
  const origin = resolveOrigin(options.origin ?? env("NEXT_PUBLIC_SITE_URL"));
  const fetcher = options.fetcher ?? fetch;
  const paths = canonicalPaths(
    records,
    options.monitoringPaths ?? publicMonitoringPaths,
    configuredPageLimit(options.pageLimit),
  );

  const [pages, healthOk, sitemapOk, robotsOk] = await Promise.all([
    crawlPages(fetcher, origin, paths),
    checkSiteResource(
      fetcher,
      origin,
      KNOWLEDGE_CMS_PUBLIC_HEALTH_PATH,
      /"status"\s*:\s*"ok"/i,
      "application/json",
    ),
    checkSiteResource(fetcher, origin, "/sitemap.xml", /<urlset\b/i, "application/xml,text/xml"),
    checkSiteResource(fetcher, origin, "/robots.txt", /user-agent\s*:/i, "text/plain"),
  ]);

  return {
    origin: origin.origin,
    pages,
    site: { healthOk, sitemapOk, robotsOk },
  };
}
