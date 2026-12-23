import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { guideSnippet } from "../lib/guideYear";
import SpokaneGuideUpdate from "../components/SpokaneGuideUpdate";
import SpokaneMedigapCosts from "../components/SpokaneMedigapCosts";
import SpokaneVideo from "../components/SpokaneVideo";
import sitemap from "../app/sitemap";

const guide = (path: string) => renderToStaticMarkup(createElement(SpokaneGuideUpdate, { path }));

test("refresh only stale snippets, leave future editorial work and unrelated pages untouched", () => {
  for (const [id, title] of [
    ["part-d", "Medicare Part D in Spokane | 2026 Drug Plan Guide"],
    ["enrollment-resources", "Medicare Enrollment Resources in Spokane | 2026 Guide"],
  ]) {
    assert.equal(guideSnippet(id, title), title.replace("2026", "2027"));
    assert.equal(guideSnippet(id, title + " archived"), title + " archived");
    assert.equal(guideSnippet("unknown", title), title);
    assert.equal(guideSnippet(id, "New 2028 title"), "New 2028 title");
  }
  assert.equal(guide("/other"), "");
});

test("published pages keep their purpose and link to canonical decision guides", () => {
  const urls = new Set(sitemap().map(entry => new URL(entry.url).pathname));
  assert.ok(urls.size >= 72);
  const partD = guide("/medicare-part-d");
  for (const amount of ["615", "700", "2,100", "2,400", "1,700"]) assert.ok(partD.includes("$" + amount));
  assert.match(partD, /medicare.gov\/health-drug-plans\/part-d\/basics\/costs/);
  assert.match(guide("/medicare-enrollment-resources"), /February 1/);
  assert.match(guide("/working-past-65-medicare"), /PEBB/);
  assert.match(guide("/rx-drug-review"), /\$96/);
  for (const url of urls) {
    const html = guide(url);
    assert.doesNotMatch(html, /<h1|<form|<script/);
    for (const [, href] of html.matchAll(/href="(\/[^"#]+)[^"]*"/g)) {
      if (href.endsWith(".pdf")) assert.equal(readFileSync("public" + href).subarray(0,4).toString(), "%PDF");
      else assert.ok(urls.has(href), href);
    }
  }
});

test("high deductible G example counts the Part B deductible just once", () => {
  const html = renderToStaticMarkup(createElement(SpokaneMedigapCosts));
  for (const value of [70 * 12, 70 * 12 + 3050, 298 * 12 + 292, (298 - 70) * 12]) {
    assert.ok(html.includes("$" + value.toLocaleString("en-US")));
  }
  assert.match(html, /\$22 more/);
});

test("videos have on-page text and require deliberate playback without an external embed", () => {
  for (const topic of ["provider", "retirement"] as const) {
    const html = renderToStaticMarkup(createElement(SpokaneVideo, { topic }));
    assert.match(html, /preload="none"/);
    assert.doesNotMatch(html, /autoplay|iframe|https:\/\//i);
    assert.equal(html.match(/<li>/g)?.length, 4);
    const src = html.match(/src="(\/guides\/[^"]+\.mp4)"/)?.[1];
    assert.ok(src);
    assert.equal(readFileSync("public" + src).subarray(4,8).toString(), "ftyp");
  }
});
