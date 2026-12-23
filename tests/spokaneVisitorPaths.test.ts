import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { annualEstimate } from "../lib/planBudget";
import { zipGuidance } from "../lib/zipGuidance";
import { buildLeadFirestoreDocument } from "../lib/leadFirestore";
import sitemap from "../app/sitemap";
import BookingOption from "../components/BookingOption";
import SpokaneMedigapCosts from "../components/SpokaneMedigapCosts";
import SpokaneDecisionGuide from "../components/SpokaneDecisionGuide";
import SpokaneNextSteps from "../components/SpokaneNextSteps";

test("Firestore retains native timestamp and server transform types used by equivalent-request checks", () => {
  const now = 123456789;
  const doc = buildLeadFirestoreDocument({ fullName: "Example Test", email: "test@example.invalid", phone: "", source: "contact" }, now);
  assert.ok(doc.submittedAt instanceof Timestamp);
  assert.equal(doc.submittedAt.toMillis(), now);
  assert.ok(doc.createdAt instanceof FieldValue);
});

test("annual comparison requires complete dollar estimates and keeps exact cents", () => {
  assert.equal(annualEstimate("0", "0"), 0);
  assert.equal(annualEstimate("55.90", "101.05"), 77185);
  for (const invalid of ["", " ", "5.", "-1", "1e3", "0.001", "1.2.3", "not a cost"]) {
    assert.equal(annualEstimate("10", invalid), null);
    assert.equal(annualEstimate(invalid, "20"), null);
  }
});

test("Spokane Medicare paths use the verified public page without appending visitor data", () => {
  const button = renderToStaticMarkup(createElement(BookingOption, { requested: false }));
  assert.ok(button.includes('href="https://agencyforgecrm.com/book/spokane-medicare-review"'));
  assert.match(button, /data-site-action="appointment_click"/);
  assert.match(button, /rel="noreferrer"/);
  assert.doesNotMatch(button, /Your request is saved/);
  assert.equal(renderToStaticMarkup(createElement(SpokaneDecisionGuide, { path: "/health-insurance-spokane" })), "");
});

test("all published ZIP guides have distinct local questions and link to canonical resources", () => {
  const paths = new Set(sitemap().map(page => new URL(page.url).pathname));
  const questions = new Set();
  for (const path of paths) {
    if (!path.startsWith("/zip/")) continue;
    const [question, example, [href]] = zipGuidance[path.slice(5)];
    assert.ok(example && paths.has(href), path);
    assert.ok(!questions.has(question));
    questions.add(question);
  }
  assert.equal(questions.size, 17);
  const nextSteps = renderToStaticMarkup(createElement(SpokaneNextSteps));
  for (const href of nextSteps.matchAll(/href="([^"]+)"/g)) assert.ok(paths.has(href[1]));
  assert.match(nextSteps, /<details/);
});

test("INA examples agree with the January 2027 Washington schedule and annual math", () => {
  const output = renderToStaticMarkup(createElement(SpokaneMedigapCosts));
  assert.match(output, /January 1, 2027/);
  for (const amount of [298, 221, 298 * 12, 221 * 12, 77 * 12, 77 * 12 - 80]) {
    assert.ok(output.includes("$" + amount.toLocaleString("en-US")));
  }
  assert.doesNotMatch(output, /\$257|\$191/);
});
