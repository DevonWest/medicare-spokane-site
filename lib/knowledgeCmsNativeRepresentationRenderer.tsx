import "server-only";

import parse, { Element } from "html-react-parser";
import type { ReactNode } from "react";
import type { KnowledgeCmsArticle } from "./knowledgeCms";
import { replaceKnowledgeCmsPublicLeadForm } from "./knowledgeCmsPublicLeadFormAdapter";
import {
  decodeKnowledgeCmsNativeRepresentationBody,
  validateKnowledgeCmsNativeRepresentationArtifact,
  type KnowledgeCmsNativeRepresentationArtifact,
  type KnowledgeCmsNativeRepresentationBody,
} from "./knowledgeCmsNativeRepresentation";

export function renderKnowledgeCmsNativeRepresentationBody(
  body: KnowledgeCmsNativeRepresentationBody,
  entryId?: string,
  publicOptions?: { beforeForm: ReactNode },
): ReactNode {
  return parse(decodeKnowledgeCmsNativeRepresentationBody(body).html, {
    replace(node, index) {
      if (!entryId) return;
      // On mobile, jump directly to the form instead of the explanatory column.
      if (publicOptions && entryId === "annual-plan-review" && node instanceof Element &&
          node.name === "section" && node.attribs.id === "plan-review-form") {
        delete node.attribs.id;
      }
      return replaceKnowledgeCmsPublicLeadForm(entryId, node, index, publicOptions);
    },
  });
}

export function renderKnowledgeCmsNativeRepresentation(
  artifact: KnowledgeCmsNativeRepresentationArtifact,
  article?: KnowledgeCmsArticle,
): ReactNode {
  const errors = validateKnowledgeCmsNativeRepresentationArtifact(
    artifact,
    article,
  );
  if (errors.length > 0) {
    throw new Error(errors.join(" "));
  }
  return renderKnowledgeCmsNativeRepresentationBody(
    artifact.body,
    artifact.entryId,
  );
}

export default function KnowledgeCmsNativeRepresentationRenderer({
  artifact,
  article,
}: {
  artifact: KnowledgeCmsNativeRepresentationArtifact;
  article?: KnowledgeCmsArticle;
}) {
  return <>{renderKnowledgeCmsNativeRepresentation(artifact, article)}</>;
}
