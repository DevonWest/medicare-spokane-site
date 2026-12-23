import SpokaneGuideUpdate from "@/components/SpokaneGuideUpdate";
import { guideSnippet } from "@/lib/guideYear";
import { cache } from "react";
import SpokaneDecisionGuide from "@/components/SpokaneDecisionGuide";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import AppointmentReviewInvitation from "@/components/AppointmentReviewInvitation";
import KnowledgeCmsPublishedArticle from "@/components/KnowledgeCmsPublishedArticle";
import SpokaneMedigapCosts from "@/components/SpokaneMedigapCosts";
import {
  getKnowledgeCmsNativeRepresentationControl,
  validateKnowledgeCmsNativeRepresentationArtifact,
} from "@/lib/knowledgeCmsNativeRepresentation";
import {
  renderKnowledgeCmsNativeRepresentationBody,
} from "@/lib/knowledgeCmsNativeRepresentationRenderer";
import {
  emitKnowledgeCmsPublicRendererEvent,
  loadKnowledgeCmsPublicRoute,
  type KnowledgeCmsPublicRendererResult,
} from "@/lib/knowledgeCmsPublicRenderer";
import {
  KNOWLEDGE_CMS_PUBLIC_CUTOVER_PROOF_HEADER,
  KNOWLEDGE_CMS_PUBLIC_CUTOVER_ROUTE_HEADER,
  getKnowledgeCmsPublicPathForEntryId,
  validateKnowledgeCmsInternalRendererRequest,
} from "@/lib/knowledgeCmsPublicRouting";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  params: Promise<{ entryId: string }>;
};

// Use a single record revision for the canonical, title and visible article.
const getPublicArticle = cache((entryId: string) => loadKnowledgeCmsPublicRoute({ entryId }));

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { entryId } = await params;
  const control = getKnowledgeCmsNativeRepresentationControl(entryId);
  if (!control) {
    return {
      robots: { index: false, follow: false, nocache: true },
    };
  }
  const result = await getPublicArticle(entryId);
  const article = result.outcome === "cms_candidate" ? result.article : undefined;
  const metadata = control.target.metadata;
  const title = article?.discoverability.pageTitle;
  const description = article?.discoverability.description;
  const canonicalUrl = article?.discoverability.canonicalPath
    ? new URL(article.discoverability.canonicalPath, metadata.canonicalUrl).toString()
    : metadata.canonicalUrl;
  return {
    title: title ? guideSnippet(entryId, title) : metadata.pageTitle,
    description: description ? guideSnippet(entryId, description) : metadata.description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: title ? guideSnippet(entryId, title) : metadata.openGraphTitle,
      description:
        description ? guideSnippet(entryId, description) : metadata.openGraphDescription,
      url: canonicalUrl,
    },
  };
}

export default async function KnowledgeCmsPublicRoute({ params }: PageProps) {
  const { entryId } = await params;
  const control = getKnowledgeCmsNativeRepresentationControl(entryId);
  const expectedPath = getKnowledgeCmsPublicPathForEntryId(entryId);
  if (!control || !expectedPath) {
    notFound();
  }
  const requestHeaders = await headers();
  if (
    !validateKnowledgeCmsInternalRendererRequest({
      entryId,
      pathHeader: requestHeaders.get(
        KNOWLEDGE_CMS_PUBLIC_CUTOVER_ROUTE_HEADER,
      ),
      proofHeader: requestHeaders.get(
        KNOWLEDGE_CMS_PUBLIC_CUTOVER_PROOF_HEADER,
      ),
    })
  ) {
    notFound();
  }

  let result = await getPublicArticle(entryId);
  if (result.outcome === "cms_candidate") {
    // Keep the immutable artifact validation as the fail-closed structure,
    // form, schema, canonical, and rollback proof. The approved article is
    // the public editorial body once that proof passes.
    const artifactErrors = validateKnowledgeCmsNativeRepresentationArtifact(
      result.artifact,
      result.article,
    );
    if (artifactErrors.length > 0) {
      result = {
        outcome: "static_fallback",
        entryId,
        path: expectedPath,
        reason: "artifact_invalid",
        elapsedMilliseconds: result.elapsedMilliseconds,
      } satisfies KnowledgeCmsPublicRendererResult;
    }
  }
  emitKnowledgeCmsPublicRendererEvent(result);
  return (
    <>
      {result.outcome === "cms_candidate" ? (
        <KnowledgeCmsPublishedArticle article={result.article} path={expectedPath} />
      ) : (
        <>
          {entryId === "annual-plan-review" ? (
            <BreadcrumbSchema items={[{ name: "Home", path: "/" }, { name: "Annual Medicare Plan Review" }]} />
          ) : null}
          <div data-knowledge-cms-fallback={result.reason === "private_article_copy" ? entryId : undefined}>
            {renderKnowledgeCmsNativeRepresentationBody(control.target.body, entryId, {
              beforeForm: <><SpokaneGuideUpdate path={expectedPath} /><SpokaneDecisionGuide path={expectedPath} /></>,
            })}
          </div>
          {expectedPath === "/medicare-supplements" ? <SpokaneMedigapCosts /> : null}
        </>
      )}
      {expectedPath === "/medicare-appointment-checklist" ? <AppointmentReviewInvitation /> : null}
    </>
  );
}
