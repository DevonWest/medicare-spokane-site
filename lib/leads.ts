/**
 * Lead capture service.
 *
 * Writes sanitized leads to a Firestore collection (`website_leads` by
 * default). The Firestore admin SDK is loaded lazily and only on the
 * server — see `lib/firebase-admin.ts`.
 *
 * Behavior summary:
 *   1. Validate + normalize the payload (`lib/leadValidation.ts`).
 *   2. Only collapse equivalent requests with the same applicant and fields
 *      in the last `DUPLICATE_WINDOW_MS` (10 min). Return their id with
 *      `duplicate: true` instead of writing a new doc.
 *   3. Otherwise, create a new doc with `status: "new"` and the canonical
 *      `source: "medicareinspokane.com"` plus all attribution fields.
 *   4. Submit the full lead payload to the CRM public form endpoint after
 *      the Firestore backup is saved.
 *
 * Errors are logged on the server with context but never surfaced to the
 * end user beyond a generic message.
 */

import "server-only";

import { isArticlePath, type ArticlePath } from "./articleAttribution";

import { FieldValue, Timestamp } from "firebase-admin/firestore";
import type { DocumentReference, Firestore } from "firebase-admin/firestore";
import {
  DUPLICATE_WINDOW_MS,
  cleanString,
  getLeadValidationErrorMessage,
  normalizeEmail,
  normalizePhone,
  validateLead,
} from "./leadValidation";
import { submitCrmLeadForm, type CrmSubmissionResult } from "./crm";
import { CRM_PUBLIC_FORM_SUBMISSION_PATH } from "./crmPaths";
import { CRM_SYNC_STATUS } from "./leadConstants";
import { getFirestoreAdmin, getFirebaseAdminEnvSummary } from "./firebase-admin";
import { buildLeadFirestoreDocument } from "./leadFirestore";
import { getSafeErrorDetails } from "./leadLogging";
import type { LeadSource } from "./leadSources";
import type { InquiryType } from "./contactReasons";
import { publicPath, referrerOrigin, sanitizeUtm, type UtmParams } from "./utm";

export interface LeadAttribution {
  /** Pathname of the page the form was submitted from (e.g. "/contact"). */
  sourcePath?: string;
  inquiryType?: InquiryType;
  landingPath?: string;
  searchAdClick?: boolean;
  articlePath?: ArticlePath;
  /** `document.referrer` at submit time, if available. */
  referrer?: string;
  /** Parsed UTM parameters captured from the visitor's session. */
  utm?: UtmParams;
  /** ISO timestamp captured client-side when the form was submitted. */
  clientSubmittedAt?: string;
}

export interface LeadPayload extends LeadAttribution {
  fullName: string;
  email: string;
  phone: string;
  zip?: string;
  message?: string;
  source: LeadSource;
}

export interface PersistedLead extends LeadPayload {
  /** Server-side ISO timestamp. Authoritative for sorting/reporting. */
  submittedAt: string;
}

export interface LeadResult {
  ok: boolean;
  id?: string;
  /** True when an existing recent lead was matched instead of creating a new one. */
  duplicate?: boolean;
  crmSyncStatus?: "synced" | "failed";
  emailStatus?: "sent" | "failed";
  /** User-facing error message (no internal details). */
  error?: string;
  errorType?: "validation" | "server";
}

interface SubmitLeadDependencies {
  submitCrmLeadForm?: typeof submitCrmLeadForm;
  getFirestoreAdmin?: () => Firestore;
  now?: () => number;
  useDevFallback?: () => boolean;
}

/** Firestore collection name. Override with `LEADS_COLLECTION` env var. */
const COLLECTION = process.env.LEADS_COLLECTION?.trim() || "website_leads";

/** Generic error message we're willing to show users. */
const GENERIC_ERROR = "We couldn't submit your request. Please call us at 509-353-0476.";

function getLeadLogContext(payload: LeadPayload): Record<string, unknown> {
  const firebase = getFirebaseAdminEnvSummary();

  return {
    source: payload.source,
    sourcePath: cleanString(payload.sourcePath) ?? null,
    hasZip: Boolean(cleanString(payload.zip)),
    hasMessage: Boolean(cleanString(payload.message)),
    hasReferrer: Boolean(cleanString(payload.referrer)),
    utmKeys: payload.utm ? Object.keys(payload.utm) : [],
    hasClientSubmittedAt: Boolean(cleanString(payload.clientSubmittedAt)),
    firebaseAdminConfigured: firebase.configured,
    hasFirebaseProjectId: firebase.hasFirebaseProjectId,
    firestoreCollection: COLLECTION,
    runtimeEnvironment: process.env.NODE_ENV ?? "development",
  };
}

function logLeadWarning(message: string, payload: LeadPayload, extra?: Record<string, unknown>) {
  console.warn(message, { ...getLeadLogContext(payload), ...extra });
}

function logLeadError(message: string, payload: LeadPayload, error: unknown, extra?: Record<string, unknown>) {
  console.error(message, { ...getLeadLogContext(payload), ...getSafeErrorDetails(error), ...extra });
}

function shouldUseDevFallback(): boolean {
  return process.env.NODE_ENV !== "production";
}

function getDevFallbackResult(payload: LeadPayload, reason: string, error?: unknown): LeadResult {
  console.warn("[leads] Firestore unavailable; using non-production placeholder.", {
    ...getLeadLogContext(payload),
    reason,
    ...(error ? getSafeErrorDetails(error) : {}),
  });
  return { ok: true, id: `placeholder-${Date.now()}` };
}

function extractCrmSyncStatus(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function extractCrmSyncAttempts(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;
}

async function updateCrmStatus(
  ref: DocumentReference,
  payload: LeadPayload,
  result: CrmSubmissionResult,
  attempts: number,
) {
  const nowIso = new Date().toISOString();

  try {
    await ref.update({
      crmSyncStatus: result.ok ? CRM_SYNC_STATUS.synced : CRM_SYNC_STATUS.failed,
      crmSyncAttempts: attempts,
      crmContactId: result.ok ? result.contactId ?? null : null,
      crmSyncedAt: result.ok ? FieldValue.serverTimestamp() : null,
      crmSyncedAtIso: result.ok ? nowIso : null,
      crmSyncFailedAt: result.ok ? null : FieldValue.serverTimestamp(),
      crmSyncFailedAtIso: result.ok ? null : nowIso,
      crmSyncErrorSafe: result.ok ? null : result.error ?? null,
      crmResponseStatus: result.status ?? null,
      crmLastAttemptAt: FieldValue.serverTimestamp(),
      crmLastAttemptAtIso: nowIso,
      crmLastError: result.ok ? null : result.error ?? null,
      crmLastResponseStatus: result.status ?? null,
      crmEndpointPath: result.path ?? null,
    });
  } catch (err) {
    logLeadError("[leads] Failed to update CRM sync status in Firestore.", payload, err, {
      leadId: ref.id,
      crmSyncStatus: result.ok ? CRM_SYNC_STATUS.synced : CRM_SYNC_STATUS.failed,
    });
  }
}

async function syncLeadToCrm(
  ref: DocumentReference,
  payload: LeadPayload,
  submitCrmLeadFormImpl: typeof submitCrmLeadForm,
  priorAttempts = 0,
): Promise<LeadResult> {
  let crmResult: CrmSubmissionResult;
  try {
    crmResult = await submitCrmLeadFormImpl({ ...payload, idempotencyKey: `spokane-${ref.id}` });
  } catch (err) {
    logLeadError("[leads] CRM form submission threw after Firestore save.", payload, err, {
      leadId: ref.id,
      crmSyncAttempts: priorAttempts + 1,
    });
    crmResult = {
      ok: false,
      path: CRM_PUBLIC_FORM_SUBMISSION_PATH,
      error: "CRM request failed after the lead was saved.",
    };
  }
  await updateCrmStatus(ref, payload, crmResult, priorAttempts + 1);

  if (!crmResult.ok) {
    console.error("[leads] CRM form submission failed.", {
      ...getLeadLogContext(payload),
      leadId: ref.id,
      crmSyncStatus: CRM_SYNC_STATUS.failed,
      crmSyncAttempts: priorAttempts + 1,
      crmResponseStatus: crmResult.status ?? null,
      crmEndpointPath: crmResult.path ?? null,
      crmSyncErrorSafe: crmResult.error ?? null,
    });
    return { ok: true, id: ref.id, crmSyncStatus: CRM_SYNC_STATUS.failed };
  }

  console.info("[leads] CRM form submitted", {
    id: ref.id,
    crmContactId: crmResult.contactId ?? null,
    crmSyncStatus: CRM_SYNC_STATUS.synced,
    source: payload.source,
    sourcePath: cleanString(payload.sourcePath) ?? null,
  });

  return { ok: true, id: ref.id, crmSyncStatus: CRM_SYNC_STATUS.synced };
}

/**
 * Submit a lead. Validates strictly, dedupes recent submissions, and
 * writes to Firestore via the admin SDK.
 */
export async function submitLeadWithDeps(payload: LeadPayload, deps: SubmitLeadDependencies = {}): Promise<LeadResult> {
  // 1) Validate.
  const validation = validateLead(payload);
  if (!validation.ok) {
    logLeadWarning("[leads] validation failed.", payload, { errors: validation.errors });
    return { ok: false, error: getLeadValidationErrorMessage(validation.errors), errorType: "validation" };
  }

  const emailNorm = normalizeEmail(payload.email);
  const phoneNorm = normalizePhone(payload.phone);

  let db: Firestore;
  try {
    db = (deps.getFirestoreAdmin ?? getFirestoreAdmin)();
  } catch (err) {
    if ((deps.useDevFallback ?? shouldUseDevFallback)()) {
      return getDevFallbackResult(payload, "firestore-admin-init-failed", err);
    }
    logLeadError("[leads] Failed to initialize Firestore admin.", payload, err, {
      firebaseAdminConfigured: getFirebaseAdminEnvSummary().configured,
    });
    return { ok: false, error: GENERIC_ERROR, errorType: "server" };
  }

  const nowMs = (deps.now ?? Date.now)();
  const submitCrmLeadFormImpl = deps.submitCrmLeadForm ?? submitCrmLeadForm;

  try {
    // Use one indexed identity as a candidate filter. A shared phone or email
    // alone must never collapse a household's distinct requests.
    const cutoff = Timestamp.fromMillis(nowMs - DUPLICATE_WINDOW_MS);
    const col = db.collection(COLLECTION);

    const identity = emailNorm ? "emailNorm" : "phoneNorm";
    const requestRef = col.doc();
    const query = col.where(identity, "==", emailNorm || phoneNorm)
      .where("submittedAt", ">=", cutoff)
      .where("submittedAt", "<=", Timestamp.fromMillis(nowMs + 30_000));
    const receipt = await db.runTransaction(async transaction => {
      const candidates = await transaction.get(query);
      const match = candidates.docs.find(candidate => {
        const saved = candidate.data();
        return saved.emailNorm === emailNorm && saved.phoneNorm === phoneNorm &&
          cleanString(saved.fullName)?.toLowerCase() === cleanString(payload.fullName)?.toLowerCase() &&
          cleanString(saved.zip) === cleanString(payload.zip) &&
          cleanString(saved.message) === cleanString(payload.message) &&
          saved.source === payload.source && cleanString(saved.sourcePath) === cleanString(payload.sourcePath) &&
          (saved.inquiryType ?? "unspecified") === (payload.inquiryType ?? "unspecified");
      });
      if (!match) {
        transaction.create(requestRef, buildLeadFirestoreDocument(payload, nowMs));
        return { kind: "new" as const, ref: requestRef };
      }
      const saved = match.data();
      const status = extractCrmSyncStatus(saved.crmSyncStatus);
      const attemptAt = Date.parse(saved.crmLastAttemptAtIso || saved.submittedAtIso);
      // Let an in-flight delivery finish. A later retry can reclaim a stalled attempt.
      if (status === CRM_SYNC_STATUS.synced ||
          (status === CRM_SYNC_STATUS.pending && nowMs - attemptAt < 30_000)) {
        return { kind: "duplicate" as const, ref: match.ref };
      }
      transaction.update(match.ref, {
        crmSyncStatus: CRM_SYNC_STATUS.pending,
        crmLastAttemptAtIso: new Date(nowMs).toISOString(),
      });
      return { kind: "retry" as const, ref: match.ref, saved };
    });

    // External delivery must stay outside Firestore's retriable transaction.
    const ref = receipt.ref;
    if (receipt.kind === "duplicate") return { ok: true, id: ref.id, duplicate: true };
    if (receipt.kind === "retry") {
      const { saved } = receipt;
      // Replay the original, never the retrying browser's identity or attribution.
      const original: LeadPayload = {
        fullName: saved.fullName, email: saved.email, phone: saved.phone,
        zip: cleanString(saved.zip), message: cleanString(saved.message),
        source: saved.source, sourcePath: publicPath(saved.sourcePath) ?? "/unknown",
        landingPath: publicPath(saved.landingPath), searchAdClick: saved.searchAdClick === true,
        inquiryType: saved.inquiryType ?? "unspecified",
        articlePath: isArticlePath(saved.articlePath) ? saved.articlePath : undefined,
        referrer: referrerOrigin(saved.referrer), utm: sanitizeUtm(saved.utm),
        clientSubmittedAt: saved.clientSubmittedAt,
      };
      return {
        ...(await syncLeadToCrm(ref, original, submitCrmLeadFormImpl, extractCrmSyncAttempts(saved.crmSyncAttempts))),
        duplicate: true,
      };
    }

    console.info("[leads] new lead written", {
      id: ref.id,
      source: payload.source,
      sourcePath: cleanString(payload.sourcePath) ?? null,
      hasZip: Boolean(cleanString(payload.zip)),
    });
    return await syncLeadToCrm(ref, payload, submitCrmLeadFormImpl);
  } catch (err) {
    if ((deps.useDevFallback ?? shouldUseDevFallback)()) {
      return getDevFallbackResult(payload, "firestore-write-failed", err);
    }
    logLeadError("[leads] Firestore query/write failed.", payload, err);
    return { ok: false, error: GENERIC_ERROR, errorType: "server" };
  }
}

export async function submitLead(payload: LeadPayload): Promise<LeadResult> {
  return submitLeadWithDeps(payload);
}
