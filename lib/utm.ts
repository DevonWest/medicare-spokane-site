import { ARTICLE_PATHS } from "./articleAttribution";
import { LEAD_SOURCES } from "./leadSources";

// Accept only public pages, never arbitrary slugs, queries, fragments, or private routes.
const publicPaths = new Set([
  "/", ...ARTICLE_PATHS, ...LEAD_SOURCES.filter(source => source !== "unknown").map(source => "/" + source),
  "/2027-medicare-changes-spokane", "/2027-medicare-costs", "/spokane-wildfire-medicare-help-2026",
  "/our-team", "/editorial-standards", "/medicare-advantage-vs-supplement-spokane",
  "/resources", "/review", "/privacy-policy",
  "/topics/medicare-supplement", "/topics/medicare-part-d", "/topics/medicare-enrollment",
  "/topics/medicare-annual-enrollment", "/topics/medicare-advantage", "/topics/medicare-for-seniors",
  ...["99201", "99202", "99203", "99204", "99205", "99206", "99207", "99208", "99212", "99216",
    "99037", "99016", "99001", "99004", "99006", "99019", "99021", "99022"].map(zip => "/zip/" + zip),
]);

export function publicPath(value: unknown): string | undefined {
  return typeof value === "string" && publicPaths.has(value) ? value : undefined;
}

export function referrerOrigin(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return undefined;
    return url.origin + "/";
  } catch {
    return undefined;
  }
}

export interface UtmParams {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
}

// Use campaign labels only. Never retain search terms, click IDs, or free text.
const sources = new Set(["google", "google-business-profile", "google_business_profile", "google-maps",
  "gbp", "gmb", "maps", "bing", "facebook", "fb", "meta", "instagram", "ig", "newsletter", "email",
  "chatgpt", "chatgpt.com", "perplexity", "youtube", "linkedin", "mss", "postcard", "qr"]);
const mediums = new Set(["organic", "local", "cpc", "ppc", "paid", "referral", "email", "social",
  "paid_social", "paidsocial", "paid-social", "social_paid", "display", "qr", "print", "direct_mail"]);
const labels = new Set(["hio", "spokane", "valley", "wa", "local", "gbp", "gmb", "maps", "google", "business",
  "profile", "website", "organic", "link", "appointment", "book", "contact", "call", "phone", "cta",
  "help", "plan", "plans", "quote", "review", "reviews", "medicare", "advantage", "supplement",
  "medigap", "aep", "oep", "t65", "turning", "65", "network", "change", "changes", "providence",
  "lead", "leads", "generation", "search", "brand", "nonbrand", "spring", "summer", "fall", "winter",
  "facebook", "meta", "instagram", "fb", "post", "ad", "video", "image", "button", "banner",
  "a", "b", "control", "test", "newsletter", "email", "2026", "2027", "2028"]);

export function sanitizeUtm(value: unknown): UtmParams | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Record<string, unknown>;
  const clean: UtmParams = {};
  for (const key of ["source", "medium", "campaign", "content"] as const) {
    const field = raw[key];
    if (typeof field !== "string" || field.length > 80) continue;
    const label = field.toLowerCase();
    if (key === "source" ? sources.has(label) : key === "medium" ? mediums.has(label)
      : label.split(/[-_]/).every(token => labels.has(token))) clean[key] = label;
  }
  return Object.keys(clean).length ? clean : undefined;
}

export function parseUtmParams(search: string): UtmParams {
  const params = new URLSearchParams(search);
  return sanitizeUtm({ source: params.get("utm_source"), medium: params.get("utm_medium"),
    campaign: params.get("utm_campaign"), content: params.get("utm_content") }) ?? {};
}

interface FirstTouch {
  landingPath?: string;
  searchAdClick?: boolean;
  referrer?: string;
  utm?: UtmParams;
}

const storageKey = "spokane:first-touch:v1";
const visitLength = 30 * 60 * 1000;

// Capture on every public route, including guides with no form. Revalidate storage on read.
export function captureFirstTouch(): FirstTouch {
  if (typeof window === "undefined") return {};
  const landingPath = publicPath(window.location.pathname);
  if (!landingPath) return {};
  const now = Date.now();
  const params = new URLSearchParams(window.location.search);
  const campaign = parseUtmParams(window.location.search);
  let touch: FirstTouch = {
    landingPath, referrer: referrerOrigin(document.referrer),
    searchAdClick: ["gclid", "dclid", "msclkid", "wbraid", "gbraid"].some(key => Boolean(params.get(key))),
    utm: Object.keys(campaign).length ? campaign : undefined,
  };
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(storageKey) || "null");
    if (publicPath(saved?.landingPath) && Number.isFinite(saved.at) && now >= saved.at &&
      now - saved.at < visitLength) {
      touch = { landingPath: saved.landingPath, referrer: referrerOrigin(saved.referrer),
        searchAdClick: saved.searchAdClick === true, utm: sanitizeUtm(saved.utm) };
    }
  } catch {
    // Restricted or damaged storage must never block a request.
  }
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify({ ...touch, at: now }));
  } catch {
    // A current-page attribution is still available without storage.
  }
  return touch;
}
