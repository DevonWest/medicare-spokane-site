"use client";

import { sendGTMEvent } from "@next/third-parties/google";
import { getGaMeasurementId, getGtmId, getSiteEnv } from "./env";
import { LEAD_SOURCES, type LeadSource } from "./leadSources";
import type { LeadSubmissionResult } from "./leadSubmissionClient";
import { phoneDigits, siteConfig } from "./site";
import { lastArticlePath } from "./articleAttribution";
import { parseUtmParams, publicPath, referrerOrigin } from "./utm";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    spokaneGaInitialized?: boolean;
  }
}

export interface LeadConversionMeta {
  source: LeadSource;
  hadMessage?: boolean;
}

export function isPublicAnalyticsPath(path: string): boolean {
  return !/^\/(admin|api|healthz)(\/|$)/.test(path);
}

/** Drop arbitrary query strings, fragments, and potential identifiers. */
export function analyticsUrl(value: string, page = false): string {
  const origin = referrerOrigin(value);
  if (!origin) return "";
  if (!page) return origin;
  const path = publicPath(new URL(value).pathname);
  return path ? new URL(path, origin).href : origin;
}

function campaignFields(): Record<string, string> {
  const { source, medium, campaign, content } = parseUtmParams(window.location.search);
  return {
    ...(source && { campaign_source: source }),
    ...(medium && { campaign_medium: medium }),
    ...(campaign && { campaign_name: campaign }),
    ...(content && { campaign_content: content }),
  };
}

function enabled(): boolean {
  return typeof window !== "undefined" && getSiteEnv() === "production" &&
    /^(www\.)?medicareinspokane\.com$/.test(window.location.hostname) &&
    isPublicAnalyticsPath(window.location.pathname);
}

export function initializeAnalytics(): boolean {
  const id = getGaMeasurementId();
  if (!id || !enabled()) return false;
  if (!window.spokaneGaInitialized) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
      // Google's command queue uses Arguments objects, not GTM event objects.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("set", {
      page_location: analyticsUrl(window.location.href, true),
      page_referrer: analyticsUrl(document.referrer),
    });
    window.gtag("config", id, {
      send_page_view: false,
      ...campaignFields(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    window.spokaneGaInitialized = true;
  }
  return true;
}

function track(name: string, params: Record<string, string> = {}): void {
  if (!enabled()) return;
  // Tracking must never turn a successfully saved request into a UI error.
  try {
    const articlePath = name === "page_view" ? undefined : lastArticlePath();
    const eventParams = { ...params, ...(articlePath ? { article_path: articlePath } : {}) };
    if (initializeAnalytics()) {
      window.gtag!("event", name, {
        ...eventParams,
        send_to: getGaMeasurementId(),
        site_env: getSiteEnv(),
        page_location: analyticsUrl(window.location.href, true),
        page_referrer: analyticsUrl(document.referrer),
      });
    } else if (getGtmId()) {
      sendGTMEvent({ event: name, ...eventParams, site_env: getSiteEnv() });
    }
  } catch {
    // An unavailable analytics service must not interrupt the website.
  }
}

export function trackPageView(): void {
  if (!enabled()) return;
  initializeAnalytics();
  window.gtag?.("set", "page_location", analyticsUrl(window.location.href, true));
  track("page_view", { page_title: document.title });
}

export function trackContactClick(href: string): void {
  const destination = href.trim().toLowerCase().split("?", 1)[0];
  if (destination.startsWith("tel:")) {
    const digits = destination.slice(4).replace(/[+().\s-]/g, "");
    if (digits === phoneDigits || digits === `1${phoneDigits}`) {
      track("phone_click", { contact_method: "phone" });
    }
  } else if (destination === `mailto:${siteConfig.email.toLowerCase()}`) {
    track("email_click", { contact_method: "email" });
  }
}

export function trackSiteAction(action: string | undefined): void {
  if (action === "appointment_click" || action === "team_intro_click" || action === "guide_request_click") {
    track(action);
  }
}

export function trackArticleHelpClick(): void {
  track("article_help_click");
}

export function trackFormStart(source: LeadSource): void {
  if (LEAD_SOURCES.includes(source)) track("form_start", { lead_source: source });
}

/** Only called after the server confirms the lead was saved. Never send form values. */
export function trackLeadConversion(result: LeadSubmissionResult, meta: LeadConversionMeta): void {
  if (result.kind !== "success" || !LEAD_SOURCES.includes(meta.source)) return;
  const params = { lead_source: meta.source, had_message: meta.hadMessage ? "yes" : "no" };
  if (!result.data.duplicate) track("generate_lead", params);
  // A retry may deliver a previously saved request. No lead IDs leave the site.
  if (result.data.crmSyncStatus === "synced") track("crm_lead_received", params);
}
