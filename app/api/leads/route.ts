import { NextResponse } from "next/server";
import { submitLead, type LeadPayload } from "@/lib/leads";
import { getFirebaseAdminEnvSummary } from "@/lib/firebase-admin";
import { getSafeErrorDetails } from "@/lib/leadLogging";
import { isArticlePath } from "@/lib/articleAttribution";
import type { LeadRequestPayload } from "@/lib/leadPayload";
import { LEAD_SOURCES, type LeadSource } from "@/lib/leadSources";
import { cleanString, validateLeadRequest } from "@/lib/leadValidation";
import { publicPath, referrerOrigin, sanitizeUtm } from "@/lib/utm";

// firebase-admin requires Node APIs — opt out of the Edge runtime explicitly.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_SOURCES: readonly LeadSource[] = LEAD_SOURCES;

function clip(value: unknown, max: number): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value);
  if (!str) return undefined;
  return str.slice(0, max);
}

function getRequestLogContext(payload: Partial<LeadPayload>, source: LeadSource): Record<string, unknown> {
  const firebase = getFirebaseAdminEnvSummary();

  return {
    source,
    sourcePath: cleanString(payload.sourcePath) ?? null,
    hasZip: Boolean(cleanString(payload.zip)),
    hasMessage: Boolean(cleanString(payload.message)),
    hasReferrer: Boolean(cleanString(payload.referrer)),
    utmKeys: payload.utm ? Object.keys(payload.utm) : [],
    hasClientSubmittedAt: Boolean(cleanString(payload.clientSubmittedAt)),
    firebaseAdminConfigured: firebase.configured,
    hasFirebaseProjectId: firebase.hasFirebaseProjectId,
  };
}

function getLeadResponseStatus(result: Awaited<ReturnType<typeof submitLead>>): number {
  return result.ok ? 200 : result.errorType === "validation" ? 400 : 500;
}

export async function handleLeadPost(
  request: Request,
  deps: { submitLead?: typeof submitLead } = {},
) {
  let body: Partial<LeadRequestPayload> & Record<string, unknown>;
  try {
    body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }
  } catch {
    const firebase = getFirebaseAdminEnvSummary();
    console.warn("[api/leads] Invalid JSON payload.", {
      contentType: request.headers.get("content-type") ?? null,
      firebaseAdminConfigured: firebase.configured,
      hasFirebaseProjectId: firebase.hasFirebaseProjectId,
    });
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const source: LeadSource = ALLOWED_SOURCES.includes(body.source as LeadSource)
    ? (body.source as LeadSource)
    : "unknown";

  const payload: LeadPayload = {
    fullName: clip(body.fullName, 200) ?? "",
    email: clip(body.email, 200) ?? "",
    phone: clip(body.phone, 50) ?? "",
    zip: clip(body.zip, 10),
    message: clip(body.message, 2000),
    source,
    // A new CMS route may precede the allowlist. Preserve the request without
    // storing its unrecognized path or using it to attribute an acquisition.
    sourcePath: publicPath(body.sourcePath) ??
      (typeof body.sourcePath === "string" && body.sourcePath.startsWith("/") ? "/unknown" : undefined),
    landingPath: publicPath(body.landingPath),
    searchAdClick: body.searchAdClick === true,
    inquiryType: body.inquiryType === "prospect" || body.inquiryType === "service" ? body.inquiryType : "unspecified",
    articlePath: isArticlePath(body.articlePath) ? body.articlePath : undefined,
    referrer: referrerOrigin(body.referrer),
    utm: sanitizeUtm(body.utm),
    clientSubmittedAt: clip(body.clientSubmittedAt, 40),
  };

  const validation = validateLeadRequest(payload);
  if (!validation.ok) {
    console.warn("[api/leads] Validation failed.", {
      ...getRequestLogContext(payload, source),
      errors: validation.errors,
    });
    return NextResponse.json({ ok: false, error: validation.error }, { status: 400 });
  }

  try {
    const result = await (deps.submitLead ?? submitLead)(payload);
    return NextResponse.json(result, { status: getLeadResponseStatus(result) });
  } catch (err) {
    // submitLead is supposed to catch its own errors, but belt-and-suspenders.
    console.error("[api/leads] Unexpected route error.", {
      ...getRequestLogContext(payload, source),
      ...getSafeErrorDetails(err),
    });
    return NextResponse.json(
      { ok: false, error: "We couldn't submit your request. Please call us at 509-353-0476." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  return handleLeadPost(request);
}
