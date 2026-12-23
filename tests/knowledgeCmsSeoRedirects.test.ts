import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { buildKnowledgeCmsTechnicalOpportunities } from "../lib/knowledgeCmsSeo";

const require = createRequire(import.meta.url);
const serverOnly = require.resolve("server-only");
require.cache[serverOnly] = { id: serverOnly, filename: serverOnly, loaded: true, exports: {} } as never;

const origin = "https://www.medicareinspokane.com";
const advantage = "/topics/medicare-advantage";
const target = "/medicare-advantage";
const seniors = "/topics/medicare-for-seniors";
const turning65 = "/turning-65-medicare-spokane";

async function scan(paths: string[], replies: Record<string, [number, string?]>, pageLimit?: number) {
  const { crawlKnowledgeCmsSite } = await import("../lib/knowledgeCmsSeoCrawler");
  const requested: string[] = [];
  let active = 0;
  let peak = 0;
  const result = await crawlKnowledgeCmsSite([], {
    origin, monitoringPaths: paths, pageLimit,
    async fetcher(input, init) {
      const url = new URL(String(input));
      assert.equal(init?.redirect, "manual");
      assert.equal(url.origin, origin);
      if (url.pathname === "/api/deployment-health") return new Response('{"status":"ok"}');
      if (url.pathname === "/sitemap.xml") return new Response("<urlset></urlset>");
      if (url.pathname === "/robots.txt") return new Response("User-agent: *");
      requested.push(url.pathname);
      peak = Math.max(peak, ++active);
      await Promise.resolve();
      active--;
      const reply = replies[url.pathname];
      if (reply) {
        const [status, location] = reply;
        return new Response(null, { status, headers: location ? { location } : {} });
      }
      return new Response(
        `<title>${url.pathname}</title><meta name="description" content="Guide to ${url.pathname}">
        <link rel="canonical" href="${url.href}"><h1>Local coverage</h1>`,
        { headers: { "content-type": "text/html" } },
      );
    },
  });
  return { requested, peak, issues: buildKnowledgeCmsTechnicalOpportunities(result.pages, result.site) };
}

test("registered permanent redirects are verified and both destinations get independent checks", async () => {
  const { requested, issues } = await scan([advantage, seniors, target], {
    [advantage]: [301, origin + target], [seniors]: [308, turning65],
  });
  assert.deepEqual(requested.sort(), [advantage, seniors, target, turning65].sort());
  assert.deepEqual(issues, []);
});

test("missing, temporary, looping, off-site and wrong redirects stay critical without being followed", async () => {
  for (const reply of [
    [301], [200], [302, target], [307, target], [410], [500],
    [301, advantage], [308, "/wrong"], [301, target + "?extra=1"],
    [301, "https://other.example" + target], [301, "https://someone@www.medicareinspokane.com" + target],
  ] as [number, string?][]) {
    const { requested, issues } = await scan([advantage], { [advantage]: reply });
    assert.deepEqual(requested.sort(), [advantage, target].sort());
    assert.ok(issues.some((issue) => issue.page === advantage && issue.priority === "critical"), JSON.stringify(reply));
  }
});

test("a correct redirect cannot hide a missing destination or a redirect back to the alias", async () => {
  for (const failed of [[404], [301, advantage]] as [number, string?][]) {
    const { requested, issues } = await scan([advantage], { [advantage]: [301, target], [target]: failed });
    assert.equal(requested.length, 2);
    assert.ok(issues.some((issue) => issue.page === target && issue.priority === "critical"));
  }
});

test("the default scan checks at most 100 pages in batches of 12 and honors a smaller limit", async () => {
  const paths = Array.from({ length: 110 }, (_, i) => `/page-${i}`);
  const full = await scan(paths, {});
  assert.equal(full.requested.length, 100);
  assert.ok(full.peak > 1 && full.peak <= 12);
  const limited = await scan(paths, {}, 4);
  assert.equal(limited.requested.length, 4);
});
