import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import WildfirePage, { metadata as wildfireMetadata } from "../app/spokane-wildfire-medicare-help-2026/page";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import {
  buildMarketUpdatesNewsSitemap,
  get2027MarketUpdatesNewestFirst,
  getMarketUpdatesNewestFirst,
  getMarketUpdateMonitoringPaths,
  getMarketUpdateSitemapEntries,
  marketUpdates,
  marketUpdatesHub,
} from "../lib/marketUpdates";
import { publicMonitoringPaths } from "../lib/publicMonitoringPaths";
import { siteConfig } from "../lib/site";

const article = readFileSync(
  new URL("../app/costco-scan-medicare-spokane/page.tsx", import.meta.url),
  "utf8",
);
const providenceArticle = readFileSync(
  new URL(
    "../app/providence-health-plan-ending-2027-washington/page.tsx",
    import.meta.url,
  ),
  "utf8",
);
const wildfireArticle = readFileSync(
  new URL(
    "../app/spokane-wildfire-medicare-help-2026/page.tsx",
    import.meta.url,
  ),
  "utf8",
);
const hub = readFileSync(
  new URL("../app/2027-medicare-changes-spokane/page.tsx", import.meta.url),
  "utf8",
);
const homepage = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const resources = readFileSync(
  new URL("../app/resources/page.tsx", import.meta.url),
  "utf8",
);
const relatedLinks = readFileSync(
  new URL("../components/MarketUpdateLinks.tsx", import.meta.url),
  "utf8",
);

test("one market-update registry drives discovery, monitoring, and internal links", () => {
  const sitemapUrls = new Set(sitemap().map((entry) => entry.url));
  const registrySitemapUrls = getMarketUpdateSitemapEntries().map((entry) => entry.url);

  for (const path of getMarketUpdateMonitoringPaths()) {
    assert.ok(publicMonitoringPaths.includes(path), `${path} should be monitored`);
  }
  assert.deepEqual(registrySitemapUrls.sort(), [
    `${siteConfig.url}${marketUpdatesHub.path}`,
    ...marketUpdates.map((update) => `${siteConfig.url}${update.path}`),
  ].sort());
  for (const url of registrySitemapUrls) {
    assert.ok(sitemapUrls.has(url), `${url} should be in the standard sitemap`);
  }

  const modifiedDates = getMarketUpdatesNewestFirst().map((entry) => entry.modifiedDate);
  assert.deepEqual(modifiedDates, [...modifiedDates].sort().reverse());
  assert.equal(marketUpdatesHub.modifiedDate, get2027MarketUpdatesNewestFirst()[0].modifiedDate);
  assert.match(homepage, /get2027MarketUpdatesNewestFirst\(\)\.slice\(0, 3\)/);
  assert.match(homepage, /update\.modifiedLabel/);
  assert.match(homepage, /href="\/providence-medicare-advantage-plans-spokane"/);
  assert.match(homepage, /href="\/providence-health-plan-ending-2027-washington"/);
  assert.match(homepage, /href=\{marketUpdatesHub\.path\}/);
  assert.match(resources, /getMarketUpdatesNewestFirst/);
  assert.match(resources, /marketUpdates\.map/);
  assert.match(hub, /get2027MarketUpdatesNewestFirst/);
  assert.deepEqual(
    get2027MarketUpdatesNewestFirst().map((update) => update.category),
    ["2027-market", "2027-market", "2027-market"],
  );
  assert.match(article, /MarketUpdateLinks/);
  assert.match(relatedLinks, /relatedUpdates\.map/);
  assert.match(relatedLinks, /href=\{marketUpdatesHub\.path\}/);
  assert.match(wildfireArticle, /MarketUpdateLinks/);
});

test("news sitemap keeps published URLs and limits news metadata to the latest two days", () => {
  const current = buildMarketUpdatesNewsSitemap(
    new Date("2026-08-19T12:00:00Z"),
  );
  assert.match(current, /xmlns:news="http:\/\/www\.google\.com\/schemas\/sitemap-news\/0\.9"/);
  assert.match(current, /<loc>https:\/\/www\.medicareinspokane\.com\/costco-scan-medicare-spokane<\/loc>/);
  assert.match(current, /<news:publication_date>2026-08-18<\/news:publication_date>/);
  assert.match(current, /<news:title>Costco and SCAN Medicare Supplement Washington Filing/);
  assert.match(
    current,
    /<loc>https:\/\/www\.medicareinspokane\.com\/providence-health-plan-ending-2027-washington<\/loc>/,
  );
  assert.match(current, /<news:publication_date>2026-08-19<\/news:publication_date>/);
  assert.match(current, /<news:title>Providence Health Plan 2027 Changes in Washington/);
  assert.doesNotMatch(current, /spokane-wildfire-medicare-help-2026/);

  const expired = buildMarketUpdatesNewsSitemap(
    new Date("2026-08-21T00:00:00Z"),
  );
  assert.match(expired, /costco-scan-medicare-spokane/);
  assert.match(expired, /providence-health-plan-ending-2027-washington/);
  assert.doesNotMatch(expired, /<news:news>/);
  assert.match(expired, /<urlset[^>]*>[\s\S]*<url>[\s\S]*<\/urlset>/);

  const wildfireCurrent = buildMarketUpdatesNewsSitemap(
    new Date("2026-08-22T12:00:00Z"),
  );
  assert.match(
    wildfireCurrent,
    /<loc>https:\/\/www\.medicareinspokane\.com\/spokane-wildfire-medicare-help-2026<\/loc>/,
  );
  assert.match(wildfireCurrent, /<news:publication_date>2026-08-22<\/news:publication_date>/);
  assert.match(wildfireCurrent, /costco-scan-medicare-spokane/);
  assert.match(wildfireCurrent, /providence-health-plan-ending-2027-washington/);
  assert.doesNotMatch(wildfireCurrent, /<news:publication_date>2026-08-18/);
  assert.doesNotMatch(wildfireCurrent, /<news:publication_date>2026-08-19/);
});

test("robots advertises both standard and news sitemaps", () => {
  assert.deepEqual(robots().sitemap, [
    `${siteConfig.url}/sitemap.xml`,
    `${siteConfig.url}/news-sitemap.xml`,
  ]);
});

test("Costco and SCAN article confirms Washington Medigap without overstating availability", () => {
  assert.match(article, /We have not confirmed Washington approval or an enrollment date/);
  assert.match(article, /IASL-135055285/);
  assert.match(article, /Plans A, G and N/);
  assert.match(article, /7% for eligible members residing with a spouse/);
  assert.match(article, /\$2 per month for payment by automatic bank withdrawal/);
  assert.match(article, /Up to \$300 annually[\s\S]*up to \$400 annually/);
  assert.match(article, /It is not a new confirmation[\s\S]*Medicare[\s\S]*Advantage plan in Spokane County/);
  assert.match(article, /Do not mix Medicare Advantage benefits with this Medicare Supplement filing/);
  assert.match(article, /Preferred Pharmacy network[\s\S]*grocery benefits/);
  assert.match(
    article,
    /Medicare Advantage rollout; they do not appear as[\s\S]*Washington Medicare Supplement filing/,
  );
  assert.match(article, /Do not assume pharmacy, grocery, rewards or[\s\S]*features apply/);
  assert.equal(
    marketUpdates.find((update) => update.path === "/costco-scan-medicare-spokane")
      ?.modifiedDate,
    "2026-11-28",
  );
  assert.match(article, /My take on the SCAN and Costco Medicare Supplement proposal/);
  assert.match(article, /nobody can know yet/);
  assert.match(article, /not a recommendation to enroll/);
  assert.match(article, /"@type": "NewsArticle"/);
  assert.match(article, /datePublished: publishedDate/);
});

test("Providence article distinguishes Medicare Advantage enrollment and the later Supplement closure", () => {
  assert.match(
    providenceArticle,
    /title: "Providence Health Plan 2027 Changes in Washington"/,
  );
  assert.match(providenceArticle, /CMS approved withdrawal of its 2027 Medicare Advantage bid/);
  assert.match(providenceArticle, /December 31, 2026/);
  assert.match(providenceArticle, /after December 7/);
  assert.match(providenceArticle, /November 1, 2026, through January 31, 2027/);
  assert.match(providenceArticle, /Medicare Supplement policies will end March 31, 2027/);
  assert.match(providenceArticle, /July 1, 2026/);
  assert.doesNotMatch(providenceArticle, /Supplement policies remain active for members in good standing|before 2027 enrollment opens/);
  assert.match(providenceArticle, /Does the announcement mean Providence hospitals are closing/);
  assert.match(providenceArticle, /"@type": "NewsArticle"/);
  assert.match(providenceArticle, /datePublished: marketUpdate\.publishedDate/);
  const update = marketUpdates.find((entry) => entry.path === "/providence-health-plan-ending-2027-washington");
  assert.equal(update?.publishedDate, "2026-08-19");
  assert.equal(update?.modifiedDate, "2026-12-07");
  assert.match(providenceArticle, /April 1, 2027/);
  assert.match(providenceArticle, /June 2, 2027/);
  assert.match(providenceArticle, /Providence Medicare Advantage network guide/);
  assert.doesNotMatch(providenceArticle, /potential agreement with another carrier/);
});

test("wildfire recovery information distinguishes the past CMS emergency from individual enrollment rights", () => {
  const update = marketUpdates.find((entry) => entry.path === "/spokane-wildfire-medicare-help-2026");
  assert.ok(update);
  assert.equal(update.publishedDate, "2026-08-22");
  assert.equal(update.modifiedDate, "2026-12-22");
  assert.equal(wildfireMetadata.description, update.summary);
  assert.equal(wildfireMetadata.openGraph?.description, update.summary);
  const html = renderToStaticMarkup(createElement(WildfirePage));
  assert.match(html, /past-emergencies\/wildfires/);
  assert.match(html, /past emergencies/);
  assert.match(html, /which enrollment period you missed/);
  assert.match(html, /eligibility and deadline/);
  assert.doesNotMatch(html + JSON.stringify(update), /protections (are )?active|emergency is still active|and are continuing|active Washington declaration|is assisting Spokane County/i);
  assert.doesNotMatch(buildMarketUpdatesNewsSitemap(new Date("2026-12-22T19:00:00Z")), /<news:publication_date>2026-08-22/);
  assert.match(wildfireArticle, /1-800-MEDICARE/);
  assert.match(wildfireArticle, /ESRD Network 16/);
  assert.match(wildfireArticle, /refill-too-soon/);
  assert.match(wildfireArticle, /"@type": "NewsArticle"/);
  assert.match(wildfireArticle, /"@type": "FAQPage"/);
});
