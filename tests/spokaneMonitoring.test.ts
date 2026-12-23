import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import sitemap from "../app/sitemap";
import { publicMonitoringPaths } from "../lib/publicMonitoringPaths";
import { getLegacyRedirectDestination } from "../lib/legacyRedirects";

const require = createRequire(import.meta.url);
const serverOnly = require.resolve("server-only");
require.cache[serverOnly] = { exports: {}, filename: serverOnly, id: serverOnly, loaded: true } as never;

test("every public Spokane sitemap URL gets bounded technical and Google checks", async () => {
  const origin = "https://www.medicareinspokane.com";
  const expected = sitemap().map(page => new URL(page.url).pathname);
  assert.ok(expected.length >= 72 && expected.length <= 100);
  assert.deepEqual(publicMonitoringPaths, expected);
  assert.ok(expected.every(path => !getLegacyRedirectDestination(path)));
  const { loadKnowledgeCmsSearchConsoleSnapshot } = await import("../lib/knowledgeCmsSearchConsole");
  const { crawlKnowledgeCmsSite } = await import("../lib/knowledgeCmsSeoCrawler");
  let active = 0, maximum = 0;
  const snapshot = await loadKnowledgeCmsSearchConsoleSnapshot({
    enabled: "true", siteUrl: "sc-domain:medicareinspokane.com", origin,
    client: { async query() { return { data: { rows: [] } }; } },
    inspectionClient: { async inspect() {
      active++;
      maximum = Math.max(active, maximum);
      await Promise.resolve();
      active--;
      return { data: { inspectionResult: { indexStatusResult: { verdict: "PASS" } } } };
    } },
  });
  assert.equal(snapshot.urlInspectionStatus, "available");
  assert.ok(maximum > 0 && maximum <= 10);
  assert.deepEqual(snapshot.urlInspections?.map(inspection => inspection.path), expected);
  const crawl = await crawlKnowledgeCmsSite([], {
    origin,
    fetcher: async () => new Response("<h1>Spokane</h1>", { headers: { "content-type": "text/html" } }),
  });
  for (const path of expected) assert.ok(crawl.pages.some(page => page.path === path), path);
});
