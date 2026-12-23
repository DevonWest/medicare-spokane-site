import assert from "node:assert/strict";
import test from "node:test";
import sitemap from "../app/sitemap";
import { captureFirstTouch, parseUtmParams, publicPath, sanitizeUtm } from "../lib/utm";

test("landing attribution supports every published sitemap path and rejects private paths", () => {
  const missing = sitemap().map(entry => new URL(entry.url).pathname).filter(path => !publicPath(path));
  assert.deepEqual(missing, []);
  for (const path of ["/admin", "/private", "/contact#private", "/contact?email=private", "/zip/12345"]) {
    assert.equal(publicPath(path), undefined);
  }
  assert.equal(sanitizeUtm({ source: "Jane", campaign: "spokane-aep-name", term: "private", medium: "private" }), undefined);
});

test("a guide without a form preserves first-touch labels across pages, never click IDs or search terms", () => {
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  let saved = "";
  const win = {
    location: { pathname: "/resources", search: "?utm_source=google&utm_medium=cpc&utm_content=private&gclid=private" },
    sessionStorage: { setItem: (_key: string, value: string) => { saved = value; }, getItem: () => saved },
  };
  Object.defineProperty(globalThis, "window", { value: win, configurable: true });
  Object.defineProperty(globalThis, "document", { value: { referrer: "https://www.google.com/search?q=private" }, configurable: true });
  try {
    const original = captureFirstTouch();
    assert.deepEqual(original, { landingPath: "/resources", utm: { source: "google", medium: "cpc" },
      searchAdClick: true, referrer: "https://www.google.com/" });
    assert.equal(saved.includes("private"), false);
    win.location = { pathname: "/contact", search: "" };
    assert.deepEqual(captureFirstTouch(), original);
    saved = JSON.stringify({ ...original, at: Date.now() - 31 * 60 * 1000 });
    assert.equal(captureFirstTouch().landingPath, "/contact");
    win.sessionStorage.getItem = () => { throw new Error("Storage blocked"); };
    win.sessionStorage.setItem = () => { throw new Error("Storage blocked"); };
    assert.equal(captureFirstTouch().landingPath, "/contact");
  } finally {
    if (oldWindow) Object.defineProperty(globalThis, "window", oldWindow); else Reflect.deleteProperty(globalThis, "window");
    if (oldDocument) Object.defineProperty(globalThis, "document", oldDocument); else Reflect.deleteProperty(globalThis, "document");
  }
});

test("the Spokane Google Business Profile campaign survives the allowlist", () => {
  const campaign = parseUtmParams("?utm_source=google&utm_medium=organic&utm_campaign=gbp_hio");
  assert.deepEqual(campaign, { source: "google", medium: "organic", campaign: "gbp_hio" });
  assert.deepEqual(sanitizeUtm(campaign), campaign);
});
