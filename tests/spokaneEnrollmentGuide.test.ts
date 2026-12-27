import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SpokaneEnrollmentGuide from "../components/SpokaneEnrollmentGuide";

const html = renderToStaticMarkup(createElement(SpokaneEnrollmentGuide));
const answers = new Map(
  Array.from(html.matchAll(/<details id="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g), ([, id, answer]) => [id, answer]),
);

test("published enrollment questions are accessible and sourced without scripting or data collection", () => {
  assert.match(html, /id="can-i-change-now"/);
  assert.doesNotMatch(html, /<h1|<form|<input|<script|agent|\/contact|agencyforgecrm/i);
  assert.equal(answers.size, 8);
  for (const [id, answer] of answers) {
    assert.match(answer, /<summary[^>]*>[^<]+\?<\/summary>/, id);
    assert.match(answer, /href="\/[a-z0-9-]+"/, id);
    assert.match(answer, /href="https:\/\/www\.(medicare|insurance\.wa)\.gov\//, id);
  }
});

test("plan changes, office participation, Medigap and employment have distinct conditions", () => {
  assert.match(answers.get("after-december-7")!, /standalone drug plans/);
  assert.match(answers.get("january-coverage")!, /one change.*Part B General Enrollment Period/);
  assert.match(answers.get("doctor-change")!, /does not automatically let you switch/);
  assert.match(answers.get("plan-ending")!, /transfers automatically/);
  assert.match(answers.get("washington-medigap")!, /B through N.*does not automatically apply/);
  assert.match(answers.get("working-at-65")!, /pays first/);
  assert.match(answers.get("leaving-work")!, /eight months.*COBRA.*August 31/);
  assert.match(answers.get("moving-to-spokane")!, /April through July/);
});
