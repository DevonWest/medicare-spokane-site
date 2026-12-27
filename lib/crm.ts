import "server-only";

import { createHash } from "node:crypto";
import { buildCrmFormSubmissionPayload, extractCrmContactId, extractCrmSubmissionId, joinCrmUrl, type CrmLeadInput } from "./crmPayload";
import { CRM_PUBLIC_FORM_SUBMISSION_PATH } from "./crmPaths";
import { env } from "./runtimeValues";
const CRM_TIMEOUT_MS = 10_000;

export interface CrmSubmissionResult {
  ok: boolean;
  submissionId?: string;
  contactId?: string;
  status?: number;
  path?: string;
  error?: string;
}

interface CrmConfig {
  baseUrl: string;
  apiKey?: string;
}

function getCrmConfig(): CrmConfig | null {
  const baseUrl = env("CRM_API_BASE_URL");
  const apiKey = env("CRM_API_KEY");

  if (!baseUrl) return null;

  return {
    baseUrl: baseUrl.replace(/\/+$/, ""),
    apiKey,
  };
}

// AgencyForge stores website receipts under the default tenant and the supplied key.
export function expectedSubmissionId(key: string): string {
  return "sub_" + createHash("sha256").update("default:" + key).digest("hex").slice(0, 24);
}

function tryParseJson(value: string): unknown {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * Submit a website lead to the CRM's public form endpoint.
 *
 * Returns the HTTP status and endpoint path for Firestore sync tracking, plus
 * any contact id the CRM chooses to expose in its response body.
 */
export async function submitCrmLeadForm(lead: CrmLeadInput): Promise<CrmSubmissionResult> {
  const config = getCrmConfig();
  if (!config) {
    return { ok: false, error: "CRM API is not configured." };
  }

  const path = CRM_PUBLIC_FORM_SUBMISSION_PATH;
  const url = joinCrmUrl(config.baseUrl, path);
  const payload = buildCrmFormSubmissionPayload(lead);

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      cache: "no-store",
      redirect: "manual",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(config.apiKey ? { "x-api-key": config.apiKey } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(CRM_TIMEOUT_MS),
    });
  } catch {
    return {
      ok: false,
      path,
      error: "CRM request failed.",
    };
  }

  if (response.ok) {
    const responseBody = tryParseJson(await response.text());
    const submissionId = extractCrmSubmissionId(responseBody);
    if (!submissionId || (lead.idempotencyKey && submissionId !== expectedSubmissionId(lead.idempotencyKey))) {
      return { ok: false, path, status: response.status, error: "Missing or mismatched CRM submission receipt." };
    }
    return {
      ok: true,
      submissionId,
      path,
      status: response.status,
      contactId: extractCrmContactId(responseBody),
    };
  }

  // The upstream error body can echo the submitted contact details.
  return {
    ok: false,
    path,
    status: response.status,
    error: `CRM request failed with status ${response.status}.`,
  };
}
