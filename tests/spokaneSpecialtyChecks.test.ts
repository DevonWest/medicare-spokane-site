import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SpokaneSpecialtyChecks, { spokaneSpecialtyChecks } from "../components/SpokaneSpecialtyChecks";

test("six Spokane specialty checks render distinct local questions and a dated provider link without scripts", () => {
  const html = renderToStaticMarkup(createElement(SpokaneSpecialtyChecks));
  assert.match(html, /id="spokane-specialty-checks"/);
  assert.match(html, /<time dateTime="2026-12-26">December 26, 2026<\/time>/i);
  assert.match(html, /cannot confirm coverage for your specific 2027 plan/);
  assert.doesNotMatch(html, /<h1|<script|<form|data-site-action/);
  assert.equal(new Set(spokaneSpecialtyChecks.map(check => check.id)).size, 6);
  assert.equal(new Set(spokaneSpecialtyChecks.map(check => check.question)).size, 6);
  assert.deepEqual([...html.matchAll(/href="https:\/\/([^/]+)\//g)].map(match => match[1]).sort(), [
    "nworthospecialists.com", "spokanedigestive.com", "www.cancercarenorthwest.com",
    "www.providence.org", "www.providence.org", "www.spokaneeye.com",
  ]);
  for (const check of spokaneSpecialtyChecks) {
    assert.ok(html.includes(`id="${check.id}"`));
    assert.ok(html.includes(check.name));
    assert.ok(html.includes(`href="${check.url}"`));
  }
});

test("office numbers use the published billing contacts and preserve the digestive center menu option", () => {
  const html = renderToStaticMarkup(createElement(SpokaneSpecialtyChecks));
  assert.deepEqual([...html.matchAll(/href="tel:\+1(\d+)"/g)].map(match => match[1]).sort(),
    ["5092281300", "5093400455", "5096239765", "5098385950"]);
  assert.match(html, /509-838-5950<\/a>, option 5/);
  assert.match(html, /62 W. 7th Ave., suites 320 and 450/);
  assert.match(html, /711 S. Cowley, suite 310/);
});
