import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { marketUpdates } from "../lib/marketUpdates";
import { providerNetworkSources } from "../lib/providerNetworks";

const require = createRequire(import.meta.url);
const serverOnly = require.resolve("server-only");
require.cache[serverOnly] = { exports: {}, filename: serverOnly, id: serverOnly, loaded: true } as never;

test("review windows use Spokane days and catch upcoming and missed dates once per story", async () => {
  const { spokaneReviewDates } = await import("../lib/spokaneSourceReviews");
  const story = marketUpdates.find(s => s.path === "/providence-health-plan-ending-2027-washington")!;
  const stories = [{ ...story, modifiedDate: "2026-12-15" as const }];
  assert.deepEqual(spokaneReviewDates(new Date("2026-12-17T07:59:59Z"), stories, []), []);
  const due = spokaneReviewDates(new Date("2026-12-17T08:00:00Z"), stories, []);
  assert.equal(due.length, 1);
  assert.equal(due[0]?.priority, "high");
  assert.match(due[0].reason, /2026-12-31/);
  const late = spokaneReviewDates(new Date("2027-02-03T12:00:00Z"), stories, []);
  assert.equal(late.length, 1);
  assert.equal(late[0].id, due[0].id);
  assert.match(late[0].reason, /2026-12-31.*2027-01-31/);
  assert.doesNotMatch(late[0].reason, /2027-03-31/);
  assert.deepEqual(spokaneReviewDates(new Date("2027-02-03T12:00:00Z"), [
    { ...story, modifiedDate: "2027-02-02" },
  ], []), []);
});

test("new articles inherit review dates and repeated carrier citations yield one reminder", async () => {
  const { spokaneReviewDates } = await import("../lib/spokaneSourceReviews");
  const story = { ...marketUpdates[0], path: "/new-update" as const,
    publishedDate: "2026-11-22" as const, modifiedDate: "2026-11-22" as const };
  const inland = providerNetworkSources.find(source => source.id === "inland-imaging-contracted-payers")!;
  const sources = [{ ...inland, checkedAt: "2026-11-22" as const }];
  assert.deepEqual(spokaneReviewDates(new Date("2026-12-21T12:00:00Z"), [story], sources), []);
  const due = spokaneReviewDates(new Date("2026-12-22T12:00:00Z"), [story], sources);
  assert.deepEqual(due.map(item => item.page), ["/new-update", "/inland-imaging-medicare-plans-spokane"]);
  assert.ok(due.every(item => item.kind === "source_freshness" && item.priority === "medium"));
  const late = spokaneReviewDates(new Date("2027-02-01T12:00:00Z"), [], sources);
  assert.equal(late[0].priority, "high");
  assert.match(late[0].reason, /inland-imaging-contracted-payers \(2026-11-22\)/);
});

const html = (body: string) => new Response(body, { headers: { "content-type": "text/html" } });
const samples = new Map([
  ["www.inlandimaging.com", "<h2>Plans not in network</h2><ul><li>SCAN Health</li></ul>"],
  ["www.cms.gov", "Wildfires – State of Washington (2026)"],
  ["www.medicare.gov", "($700 in 2027) and <strong>$2,400</strong> in 2027"],
  ["www.providencehealthplan.com", "March 31, 2027 and June 2, 2027"],
]);

test("fixed public checks limit requests and discard third-party material", async () => {
  const { checkSpokaneSources } = await import("../lib/spokaneSourceReviews");
  const seen: string[] = [];
  const normal = await checkSpokaneSources(async (input, init) => {
    const url = new URL(String(input));
    seen.push(url.hostname);
    assert.equal(url.protocol, "https:");
    assert.equal(init?.redirect, "error");
    assert.equal(init?.credentials, "omit");
    assert.ok(init?.signal);
    return html(samples.get(url.hostname) ?? "");
  });
  assert.deepEqual(normal, []);
  assert.deepEqual(seen.sort(), Array.from(samples.keys()).sort());

  const changed = await checkSpokaneSources(async input => {
    const host = new URL(String(input)).hostname;
    if (host === "www.inlandimaging.com") return html("SCAN Health<h2>Plans not in network</h2><script>SCAN Health</script>untrusted");
    if (host === "www.medicare.gov") return html("$700 in 2027. untrusted");
    return html(samples.get(host)!);
  });
  assert.equal(changed.length, 2);
  assert.ok(changed.every(item => item.priority === "high"));
  assert.doesNotMatch(JSON.stringify(changed), /untrusted/);
});

test("redirects, excess bytes, timeouts and invalid formats cannot fail the site scan", async () => {
  const { checkSpokaneSources } = await import("../lib/spokaneSourceReviews");
  const alerts = await checkSpokaneSources(async input => {
    switch (new URL(String(input)).hostname) {
      case "www.cms.gov": throw new Error("private network details");
      case "www.medicare.gov": return Response.redirect("https://untrusted.invalid/");
      case "www.inlandimaging.com": return html(samples.get("www.inlandimaging.com") + "a".repeat(1_000_001));
      default: return new Response("wrong format");
    }
  });
  assert.equal(alerts.length, 4);
  assert.ok(alerts.every(item => item.priority === "medium" && item.reason.includes("could not read")));
  assert.doesNotMatch(JSON.stringify(alerts), /untrusted|private network details/);
});
