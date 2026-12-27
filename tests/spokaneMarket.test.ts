import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SpokaneMarketReport from "../components/SpokaneMarketReport";
import { findSpokanePlans, market2026, market2027, spokanePlans } from "../lib/spokaneMarket";

test("CMS Spokane County counts, scope and limits reconcile across the two files", () => {
  assert.deepEqual(market2026, { total: 59, mapd: 24, medicalOnly: 8, snp: 27, zeroPremium: 18, medianLimit: 6700 });
  assert.deepEqual(market2027, { total: 47, mapd: 18, medicalOnly: 7, snp: 22, zeroPremium: 11, medianLimit: 7150 });
  assert.equal(new Set(spokanePlans.map((p) => p.id)).size, 68);
  const matched = spokanePlans.filter((p) => p.before && p.after);
  assert.equal(matched.length, 38);
  assert.equal(matched.filter((p) => p.cost2026 && p.cost2027).length, 15);
  assert.equal(matched.filter((p) => p.cost2026 && p.cost2027 && p.cost2027[1] > p.cost2026[1]).length, 13);
  assert.equal(spokanePlans.filter((p) => p.status === "ended").length, 18);
  assert.equal(spokanePlans.filter((p) => p.status === "added").length, 9);
  assert.equal(spokanePlans.filter((p) => p.destinations?.length === 1).length, 2);
  assert.equal(spokanePlans.filter((p) => p.status === "multiple").length, 1);
  for (const p of spokanePlans) {
    assert.equal(Boolean(p.cost2026), p.kind === "MA-PD" && Boolean(p.before));
    assert.equal(Boolean(p.cost2027), p.kind === "MA-PD" && Boolean(p.after));
    for (const code of p.destinations ?? []) assert.ok(findSpokanePlans(code)[0]?.after);
  }
});

test("plan lookup distinguishes renewals, terminations, split records and successor codes", () => {
  for (const plan of spokanePlans) {
    assert.deepEqual(findSpokanePlans(plan.id), [plan]);
    assert.deepEqual(findSpokanePlans(plan.id.slice(0, 9)), [plan]);
    for (const name of [plan.before, plan.after]) {
      if (name) assert.ok(findSpokanePlans(name).includes(plan));
    }
  }
  for (const value of ["h3805034", "H3805 034", "WA-0009", "UnitedHealthcare WA-0009"]) {
    assert.deepEqual(findSpokanePlans(value).map((p) => p.status), ["ended"]);
  }
  assert.deepEqual(findSpokanePlans("UHC WA-8").map((p) => p.id), ["H3805-033-000"]);
  assert.deepEqual(findSpokanePlans("H5216-427-000"), []);
  assert.deepEqual(findSpokanePlans("H1894-002")[0].destinations, ["H8849-015", "H8849-017"]);
  assert.deepEqual(findSpokanePlans("SCAN MyChoice")[0].destinations, ["H4026-001"]);
  assert.deepEqual(findSpokanePlans("H1894-011")[0].destinations, ["H8849-016"]);
  assert.equal(findSpokanePlans("MultiCare").length, 2);
  assert.equal(findSpokanePlans("  ").length, 68);
  assert.deepEqual(findSpokanePlans("---"), []);
});

test("public codes, market comparison and cited next steps render without JavaScript", () => {
  const html = renderToStaticMarkup(createElement(SpokaneMarketReport));
  assert.match(html, /id="spokane-plan-lookup"/);
  assert.match(html, /<summary[^>]*>Browse all 68/);
  for (const plan of spokanePlans) assert.ok(html.includes(plan.id));
  assert.match(html, /\$6,700 to \$7,150/);
  assert.match(html, /2027-part-cd-plan-crosswalk/);
  assert.match(html, /www.cms.gov\/medicare\/coverage\/prescription-drug-coverage/);
  assert.match(html, /www.medicare.gov\/.*special-enrollment-periods/);
  assert.doesNotMatch(html, /<form|<input[^>]* name=|data-site-action/);
});
