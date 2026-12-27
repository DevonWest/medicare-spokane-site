import type { ArticlePath } from "./articleAttribution";
import { CRM_PUBLIC_FORM_SLUG } from "./crmPaths";
import { readRecordString } from "./runtimeValues";
import { SITE_SOURCE } from "./leadConstants";
import { cleanString, normalizeEmail } from "./leadValidation";
import { siteConfig } from "./site";
import type { InquiryType } from "./contactReasons";
import type { UtmParams } from "./utm";

export interface CrmLeadInput {
  idempotencyKey?: string;
  fullName: string;
  email: string;
  phone: string;
  zip?: string;
  message?: string;
  source: string;
  sourcePath?: string;
  inquiryType?: InquiryType;
  landingPath?: string;
  searchAdClick?: boolean;
  articlePath?: ArticlePath;
  referrer?: string;
  utm?: UtmParams;
  clientSubmittedAt?: string;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is Exclude<typeof item, undefined> => item !== undefined)
      .map((item) => stripUndefined(item)) as T;
  }

  if (value && Object.prototype.toString.call(value) === "[object Object]") {
    const out: Record<string, unknown> = {};
    for (const [key, nestedValue] of Object.entries(value)) {
      if (nestedValue === undefined) continue;
      out[key] = stripUndefined(nestedValue);
    }
    return out as T;
  }

  return value;
}

export function joinCrmUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

function buildSourceUrl(sourcePath: string | undefined): string {
  const siteUrl = siteConfig.url.replace(/\/+$/, "");
  const cleanPath = cleanString(sourcePath);

  if (!cleanPath || cleanPath === "/") {
    return `${siteUrl}/`;
  }

  return joinCrmUrl(siteUrl, cleanPath);
}

/** Build the CRM public form payload, keeping the visitor name in `fullName`. */
export function buildCrmFormSubmissionPayload(lead: CrmLeadInput): Record<string, unknown> {
  const pageSource = cleanString(lead.source);

  return stripUndefined({
    formSlug: CRM_PUBLIC_FORM_SLUG,
    idempotencyKey: lead.idempotencyKey,
    source: SITE_SOURCE,
    sourceUrl: buildSourceUrl(lead.sourcePath),
    pageSource,
    pageIdentifier: pageSource,
    fullName: cleanString(lead.fullName) ?? "",
    email: normalizeEmail(lead.email),
    phone: cleanString(lead.phone) ?? "",
    zip: cleanString(lead.zip),
    message: cleanString(lead.message),
    sourcePath: cleanString(lead.sourcePath),
    landingPage: lead.landingPath ? buildSourceUrl(lead.landingPath) : undefined,
    searchAdClick: lead.searchAdClick === true ? true : undefined,
    metadata: lead.articlePath || lead.inquiryType
      ? { articlePath: lead.articlePath, inquiryType: lead.inquiryType }
      : undefined,
    referrer: cleanString(lead.referrer),
    utmSource: lead.utm?.source,
    utmMedium: lead.utm?.medium,
    utmCampaign: lead.utm?.campaign,
    utmContent: lead.utm?.content,
    clientSubmittedAt: cleanString(lead.clientSubmittedAt),
    siteSource: SITE_SOURCE,
  });
}

export function hasCrmReceipt(value: unknown): boolean {
  return Boolean(extractCrmSubmissionId(value));
}

export function extractCrmSubmissionId(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  const receipt = value as Record<string, unknown>;
  return receipt.success === true ? readRecordString(receipt, "submissionId") : undefined;
}

export function extractCrmContactId(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;

  const record = value as Record<string, unknown>;

  return (
    readRecordString(record, "id") ??
    readRecordString(record, "contactId") ??
    extractCrmContactId(record.contact) ??
    extractCrmContactId(record.data)
  );
}
