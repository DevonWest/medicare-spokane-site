import "server-only";

import { createHmac } from "node:crypto";
import { submitCrmLeadForm } from "./crm";
import { buildCrmFormSubmissionPayload } from "./crmPayload";
import { CRM_PUBLIC_FORM_SUBMISSION_PATH } from "./crmPaths";
import { CRM_SYNC_STATUS, SITE_SOURCE } from "./leadConstants";
import { LEAD_SOURCES, type LeadSource } from "./leadSources";
import { normalizeEmail, normalizePhone, validateLeadRequest } from "./leadValidation";
import type { LeadPayload } from "./leads";
import { env, readRecordString } from "./runtimeValues";
import { publicPath, referrerOrigin, sanitizeUtm } from "./utm";
import { isArticlePath } from "./articleAttribution";

export function websiteKey(id: string): string {
  return `spokane-${id}`;
}

// Match the Firebase Admin project's environment fallback order.
function sourceProject() {
  return env("FIREBASE_PROJECT_ID") ?? env("GOOGLE_CLOUD_PROJECT") ?? env("GCLOUD_PROJECT") ?? env("GCP_PROJECT");
}

export function websiteEnvironment() {
  return env("NEXT_PUBLIC_SITE_ENV") ?? "unknown";
}

const productionOrigins = new Set([
  "https://agencyforgecrm.com", "https://crm-prod-910764532297.us-west1.run.app",
]);

function crmOrigin() {
  return env("CRM_API_BASE_URL")?.replace(/\/+$/, "");
}

/** Bind the API body to one backup store, independent of Firestore map key ordering. */
export function crmReceiptMetadata(id: string, lead: LeadPayload, submittedAtIso: string) {
  const crmIdempotencyKey = websiteKey(id);
  const body = buildCrmFormSubmissionPayload({ ...lead, idempotencyKey: crmIdempotencyKey });
  const key = env("CRM_API_KEY");
  const scope = [
    "spokane:website-lead:v1", sourceProject(), websiteEnvironment(), "(default)", env("LEADS_COLLECTION") ?? "website_leads",
    crmOrigin(), CRM_PUBLIC_FORM_SUBMISSION_PATH, submittedAtIso,
  ];
  const canonical = JSON.stringify([...scope, body], (_, value) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
      : value,
  );
  return {
    siteEnv: websiteEnvironment(),
    crmIdempotencyKey,
    crmPayloadVersion: 1,
    // A backup created without a key may be reviewed but must never be replayed.
    crmPayloadFingerprint: key ? createHmac("sha256", key).update(canonical).digest("hex") : null,
    crmSubmissionId: null,
  };
}

/** A retry must use the original receipt, never fields from a later browser request. */
export function originalWebsiteLead(id: string, saved: Record<string, unknown>): LeadPayload | undefined {
  if (!/^[A-Za-z0-9_-]{1,120}$/.test(id) || saved.siteSource !== SITE_SOURCE || saved.siteEnv !== websiteEnvironment() ||
      saved.crmPayloadVersion !== 1 || saved.crmIdempotencyKey !== websiteKey(id) ||
      saved.crmSubmissionId != null || saved.crmContactId != null ||
      typeof saved.crmPayloadFingerprint !== "string" ||
      typeof saved.submittedAtIso !== "string" || !Number.isFinite(Date.parse(saved.submittedAtIso)) ||
      (saved.crmSyncStatus !== CRM_SYNC_STATUS.pending && saved.crmSyncStatus !== CRM_SYNC_STATUS.failed) ||
      typeof saved.fullName !== "string" || typeof saved.email !== "string" || typeof saved.phone !== "string" ||
      normalizePhone(saved.phone) !== saved.phoneNorm || normalizeEmail(saved.email) !== saved.emailNorm ||
      !LEAD_SOURCES.includes(saved.source as LeadSource)) return undefined;

  const lead: LeadPayload = {
    fullName: saved.fullName, email: saved.email, phone: saved.phone,
    zip: readRecordString(saved, "zip"), message: readRecordString(saved, "message"),
    source: saved.source as LeadSource,
    clientSubmittedAt: readRecordString(saved, "clientSubmittedAt"),
    sourcePath: saved.sourcePath === "/unknown" ? "/unknown" : publicPath(saved.sourcePath),
    landingPath: publicPath(saved.landingPath),
    inquiryType: saved.inquiryType === "service" || saved.inquiryType === "prospect" ||
      saved.inquiryType === "unspecified" ? saved.inquiryType : undefined,
    searchAdClick: saved.searchAdClick === true,
    articlePath: isArticlePath(saved.articlePath) ? saved.articlePath : undefined,
    referrer: referrerOrigin(saved.referrer),
    utm: sanitizeUtm(saved.utm),
  };
  if (!validateLeadRequest(lead).ok ||
      crmReceiptMetadata(id, lead, saved.submittedAtIso).crmPayloadFingerprint !== saved.crmPayloadFingerprint) return undefined;
  return lead;
}

/** Internal only. The authorized reconciler verifies a missing CRM row and owns the lease and writes. */
export async function replayWebsiteLead(
  id: string, saved: Record<string, unknown>,
): Promise<{ status: "accepted"; submissionId: string } | { status: "review" | "retry" }> {
  const lead = originalWebsiteLead(id, saved);
  if (!lead || saved.siteEnv !== "production" || !sourceProject() || !productionOrigins.has(crmOrigin() ?? "")) {
    return { status: "review" };
  }
  try {
    const result = await submitCrmLeadForm({ ...lead, idempotencyKey: websiteKey(id) });
    if (result.ok && result.submissionId) return { status: "accepted", submissionId: result.submissionId };
    const code = result.status;
    return { status: code === undefined || code >= 500 || code === 408 || code === 429 ? "retry" : "review" };
  } catch {
    return { status: "retry" };
  }
}
