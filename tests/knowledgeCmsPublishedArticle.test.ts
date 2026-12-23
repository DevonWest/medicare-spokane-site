import assert from "node:assert/strict";
import { test } from "node:test";
import { publicArticleForm } from "../lib/knowledgeCmsLeadFormOptions";
import { knowledgeCmsRouteParityManifest } from "../lib/knowledgeCmsRouteParity";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import KnowledgeCmsPublishedArticle from "../components/KnowledgeCmsPublishedArticle";
import type { KnowledgeCmsArticle } from "../lib/knowledgeCms";

const article: KnowledgeCmsArticle = {
  schemaVersion: 1,
  id: "resource-entry--appointment-checklist",
  kind: "article",
  slug: "medicare-appointment-checklist",
  status: "published",
  ownerId: "author",
  title: "Updated Medicare Appointment Checklist",
  summary: "A current Spokane checklist from the CMS.",
  body: [
    "# CMS body heading",
    "",
    "This is the **improved body** with [official guidance](https://www.medicare.gov/).",
    "",
    "- Medicare card",
    "- Prescription list",
    "",
    "| Item | Why |",
    "| --- | --- |",
    "| Medications | Plan review |",
  ].join("\n"),
  bodyFormat: "markdown",
  searchTerms: [],
  relationships: {
    articleIds: [],
    topicIds: [],
    faqIds: [],
    citySlugs: [],
    agentSlugs: [],
    carrierNames: [],
    existingPaths: ["/medicare-appointment-checklist"],
  },
  sources: [
    {
      id: "medicare",
      kind: "official",
      title: "Medicare.gov",
      publisher: "Centers for Medicare & Medicaid Services",
      url: "https://www.medicare.gov/",
      checkedAt: "2026-08-10",
      reviewDueAt: "2027-02-06",
    },
  ],
  discoverability: {
    pageTitle: "Updated Medicare Appointment Checklist",
    description: "Current checklist.",
    canonicalPath: "/medicare-appointment-checklist",
    indexing: "blocked",
  },
  review: {
    reviewerAgentSlug: "reviewer",
    reviewerVerificationId: "verification",
    reviewedAt: "2026-08-10T12:00:00.000Z",
    reviewDueAt: "2027-02-06",
  },
  publication: {
    publishedAt: "2026-08-10T12:30:00.000Z",
    publishedBy: "publisher",
  },
  audit: {
    revision: 5,
    createdAt: "2026-07-30T12:00:00.000Z",
    createdBy: "author",
    updatedAt: "2026-08-10T12:30:00.000Z",
    updatedBy: "publisher",
  },
};

test("the production CMS renderer uses the approved Markdown body and preserves conversion and compliance elements", () => {
  const html = renderToStaticMarkup(
    createElement(KnowledgeCmsPublishedArticle, {
      article,
      path: "/medicare-appointment-checklist",
    }),
  );

  assert.match(html, /Updated Medicare Appointment Checklist/);
  assert.match(html, /CMS body heading/);
  assert.match(html, /improved body/);
  assert.match(html, /<table/);
  assert.match(html, /Request Local Help/);
  assert.match(html, /Plan availability/);
  assert.match(html, /Official sources/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.match(html, /"@type":"FAQPage"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.doesNotMatch(html, /<h1[^>]*>CMS body heading/);
});

test("the published plan review page preserves direct links to its form", () => {
  const html = renderToStaticMarkup(
    createElement(KnowledgeCmsPublishedArticle, { article, path: "/medicare-plan-review-spokane" }),
  );
  const helpSection = html.match(/<section id="cms-article-help"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.match(helpSection ?? "", /id="plan-review-form"[^>]*>[\s\S]*?<form\b/);
});

test("health coverage inquiries use coverage-specific consent on each CMS route", () => {
  const paths = knowledgeCmsRouteParityManifest.filter(({ path }) => path.includes("health-insurance"));
  assert.equal(paths.length, 5);
  for (const { path } of paths) {
    const html = renderToStaticMarkup(createElement(KnowledgeCmsPublishedArticle, { article, path }));
    const form = html.match(/<form\b[^>]*>([\s\S]*?)<\/form>/)?.[1] ?? "";
    assert.match(form, /Request Health Insurance Help/, path);
    assert.match(form, /about health insurance options/, path);
    assert.doesNotMatch(form, /about Medicare insurance options|No-Cost Medicare Review|turning 65/i, path);
    assert.equal((html.match(/<form\b/g) ?? []).length, 1, path);
  }
  assert.equal(publicArticleForm("advantage-vs-supplement")?.source, "advantage-vs-supplement");
});

test("editorial notes are never printed by the article component", () => {
  const html = renderToStaticMarkup(createElement(KnowledgeCmsPublishedArticle, {
    article: { ...article, body: "Private migration control record." }, path: "/medicare-plan-review-spokane",
  }));
  assert.equal(html, "");
});

test("a verified human editorial review can be shown without exposing an account ID or private notes", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-22T14:00:00Z") });
  const review = {
    ...article.review!,
    reviewedBy: "private-user-id", reviewerAgentSlug: "devon-west",
    reviewerVerificationId: "devon-west-wa-oic-2026-07-31",
    decisionNote: "Compared the article with its official sources.",
  };
  const render = (overrides = {}) => renderToStaticMarkup(createElement(
    KnowledgeCmsPublishedArticle,
    { article: { ...article, review: { ...review, ...overrides } }, path: "/medicare-appointment-checklist" },
  ));
  const html = render();
  assert.match(html, /Reviewed by [\s\S]*?Devon West/);
  assert.match(html, /August 10, 2026/);
  assert.doesNotMatch(html, /private-user-id|Compared the article/);
  assert.doesNotMatch(render({ decisionNote: "Compared the governed migration record with sources." }), /Reviewed by /);
  assert.doesNotMatch(render({ reviewDueAt: "2026-11-01" }), /Reviewed by /);
  assert.doesNotMatch(render({ reviewerVerificationId: "unknown" }), /Reviewed by /);
});
