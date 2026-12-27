import { createElement } from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import assert from "node:assert/strict";
import test from "node:test";
import sitemap from "../app/sitemap";
import ArticleHelp from "../components/ArticleHelp";
import SpokaneGuideUpdate from "../components/SpokaneGuideUpdate";
import LocalCareChecklist from "../components/LocalCareChecklist";
import MedigapVisitEstimate from "../components/MedigapVisitEstimate";
import { currentMedigapExamples, currentMedigapSources } from "../lib/medigapYear";
import { spokaneAreaCities } from "../lib/cities";
import { isArticlePath } from "../lib/articleAttribution";

test("local examples link to existing destinations and the year-round guides stay server rendered", () => {
  const paths = new Set(sitemap().map(({url}) => new URL(url).pathname));
  const examples = spokaneAreaCities.map(({slug}) => html(createElement(LocalCareChecklist, {slug})));
  assert.equal(new Set(examples).size, spokaneAreaCities.length);
  for (const example of examples) {
    assert.match(example, /<h3/);
    assert.doesNotMatch(example, /<form|<h1|<script/);
    for (const [, path] of example.matchAll(/href="(\/[^"#]+)/g)) assert.ok(paths.has(path), path);
  }
  const plan = html(createElement(SpokaneGuideUpdate, {path: "/medicare-advantage"}));
  assert.match(plan, /47 plans/);
  assert.match(plan, /spokane-plan-lookup/);
  assert.match(plan, /\$90 less/);
  const dates = html(createElement(SpokaneGuideUpdate, {path: "/medicare-enrollment-resources"}));
  assert.match(dates, /id="can-i-change-now"/);
  assert.match(dates, /February 1/);
});

test("preserve unrelated and historical amounts and keep a consistent 2027 example", () => {
  const guide = "/medicare-supplements";
  const legacy = "In 2026, the Part B deductible is $283. The deductible is $2,950 in 2026.";
  assert.equal(currentMedigapExamples(guide, legacy), "In 2027, the Part B deductible is $292. The deductible is $3,050 in 2027.");
  assert.equal(currentMedigapExamples("/2027-medicare-costs", legacy), legacy);
  const updated = "The 2026 premium was $283. In 2028, look up current prices.";
  assert.equal(currentMedigapExamples(guide, updated), updated);
  assert.match(html(createElement(MedigapVisitEstimate)), /Plan N costs \$844 less/);
});

test("a reader can schedule without moving personal details or counting a click as a booking", () => {
  const markup = html(createElement(ArticleHelp, {topic: "providence", compact: true, earlyReview: true}));
  assert.match(markup, /href="https:\/\/agencyforgecrm.com\/book\/spokane-medicare-review" rel="noreferrer"/);
  assert.match(markup, /data-site-action="appointment_click"/);
  assert.match(markup, /data-site-action="team_intro_click"/);
  assert.doesNotMatch(markup, /generate_lead|<form|<script/);
  for (const path of ["/medicare-enrollment-resources", "/working-past-65-medicare", "/medicare-advantage", "/2027-medicare-changes-spokane"]) {
    assert.equal(isArticlePath(path), true);
    assert.equal(isArticlePath(path + "?q=example"), false);
    assert.equal(isArticlePath(path + "#appointment"), false);
  }
});

test("published Plan G Markdown keeps emphasis and the same amounts throughout", () => {
  const path = "/medicare-supplements";
  const article = [
    "In 2026, the Part B deductible is **$283**.",
    "The deductible is **$2,950 in 2026**.",
    "The 2026 Part B deductible of **$283** is paid first and counts toward the $2,950.",
    "You pay until your eligible cost-sharing reaches the $2,950 deductible.",
    "Cost-sharing, when applicable, also counts toward the $2,950.",
  ].join("\n\n");
  const current = currentMedigapExamples(path, article);
  assert.equal(current, article.replaceAll("2026", "2027").replaceAll("$283", "$292").replaceAll("$2,950", "$3,050"));
  assert.equal(currentMedigapExamples(path, current), current);
  assert.equal(currentMedigapExamples("/medicare-part-d", article), article);
  const saved = [{ title: "2026 Medicare Parts A & B Premiums and Deductibles",
    url: "https://www.cms.gov/", publisher: "CMS", checkedAt: "2026-08-10" }];
  const revised = currentMedigapSources(path, saved);
  assert.equal(revised.length, 2);
  assert.match(revised[0].title, /2027/);
  assert.match(revised[1].url, /deductible-announcements/);
  assert.equal(currentMedigapSources(path, revised), revised);
  assert.equal(currentMedigapSources("/medicare-advantage", saved), saved);
});
