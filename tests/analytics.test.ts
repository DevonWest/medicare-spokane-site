import assert from "node:assert/strict";
import { test } from "node:test";
import { siteConfig } from "../lib/site";
import { analyticsUrl, isPublicAnalyticsPath, trackLeadConversion, trackPageView, trackContactClick, trackSiteAction } from "../lib/analytics";

test("analytics drops query strings and unknown paths from page and referrer URLs", () => {
  const url = analyticsUrl("https://www.medicareinspokane.com/contact?email=jane@example.com&phone=5095550100&utm_source=facebook&utm_campaign=spokane-aep-2027&utm_term=diabetes#jane", true);
  assert.equal(url, "https://www.medicareinspokane.com/contact");
  assert.equal(analyticsUrl("https://example.com/patient?email=private"), "https://example.com/");
  assert.equal(analyticsUrl("https://www.medicareinspokane.com/private/user", true), "https://www.medicareinspokane.com/");
  assert.equal(analyticsUrl("https://example.com/?utm_campaign=jane@example.com", true), "https://example.com/");
  assert.equal(analyticsUrl("mailto:jane@example.com"), "");
  assert.equal(isPublicAnalyticsPath("/admin/knowledge/123"), false);
  assert.equal(isPublicAnalyticsPath("/contact"), true);
});

test("queues page, contact and saved-lead events once configured without form values", () => {
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  const win = { location: { hostname: "www.medicareinspokane.com", pathname: "/contact", href: "https://www.medicareinspokane.com/contact?email=jane@example.com" }, dataLayer: [] as unknown[] };
  Object.defineProperty(globalThis, "window", { value: win, configurable: true });
  Object.defineProperty(globalThis, "document", { value: { title: "Contact", referrer: "https://google.com/?q=private" }, configurable: true });
  try {
    trackPageView();
    trackContactClick(`tel:+1 ${siteConfig.phone}`);
    trackContactClick("tel:+18006334227");
    trackContactClick("tel:+18887374455");
    trackContactClick(`mailto:${siteConfig.email}?subject=private`);
    trackContactClick("mailto:someone@example.com");
    const saved = { kind: "success", data: { ok: true, id: "private-lead", crmSyncStatus: "failed" } } as const;
    trackLeadConversion(saved, { source: "contact", hadMessage: true });
    trackLeadConversion({ kind: "success", data: { ok: true, duplicate: true } }, { source: "contact" });
    trackLeadConversion({ kind: "api-error", message: "private" }, { source: "contact" });
    trackLeadConversion({ kind: "success", data: { ok: true, crmSyncStatus: "synced" } }, { source: "homepage" });
    for (const action of ["appointment_click", "guide_request_click", "team_intro_click", "private", undefined]) {
      trackSiteAction(action);
    }
    const commands = win.dataLayer.map((entry) => Array.from(entry as ArrayLike<unknown>));
    assert.equal(commands.filter((entry) => entry[0] === "config").length, 1);
    assert.deepEqual(commands.filter((entry) => entry[0] === "event").map((entry) => entry[1]), [
      "page_view", "phone_click", "email_click", "generate_lead",
      "generate_lead", "crm_lead_received", "appointment_click", "guide_request_click", "team_intro_click",
    ]);
    assert.equal(JSON.stringify(commands).includes("jane"), false);
    assert.equal(JSON.stringify(commands).includes("private"), false);
    win.location.pathname = "/admin/knowledge";
    const count = win.dataLayer.length;
    trackLeadConversion(saved, { source: "contact" });
    assert.equal(win.dataLayer.length, count);
    win.location.pathname = "/contact";
    win.location.hostname = "localhost";
    trackLeadConversion(saved, { source: "contact" });
    assert.equal(win.dataLayer.length, count);
  } finally {
    if (oldWindow) Object.defineProperty(globalThis, "window", oldWindow); else Reflect.deleteProperty(globalThis, "window");
    if (oldDocument) Object.defineProperty(globalThis, "document", oldDocument); else Reflect.deleteProperty(globalThis, "document");
  }
});
