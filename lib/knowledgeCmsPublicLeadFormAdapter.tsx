import "server-only";

import { Element, type DOMNode } from "html-react-parser";
import LeadForm from "@/components/LeadForm";
import { adapters, publicArticleForm } from "./knowledgeCmsLeadFormOptions";
import type { ReactNode } from "react";

const leadFormRootClass =
  "scroll-mt-[calc(var(--mobile-header-offset)+0.75rem)]";

function isLeadFormRoot(node: DOMNode): node is Element {
  return (
    node instanceof Element &&
    node.name === "div" &&
    (node.attribs.class ?? "").split(/\s+/).includes(leadFormRootClass)
  );
}

export function replaceKnowledgeCmsPublicLeadForm(
  entryId: string,
  node: DOMNode,
  index: number,
  publicOptions?: { beforeForm: ReactNode },
) {
  const adapter = adapters[entryId];
  if (!adapter || !isLeadFormRoot(node)) {
    return undefined;
  }
  if (publicOptions) {
    return (
      <div key={`knowledge-cms-lead-form-${index}`}>
        {publicOptions.beforeForm}
        <div id="cms-article-help" className={leadFormRootClass}>
          <div id={entryId === "annual-plan-review" ? "plan-review-form" : undefined} className={leadFormRootClass}>
            <LeadForm {...adapter} {...publicArticleForm(entryId)} />
          </div>
        </div>
      </div>
    );
  }
  return <LeadForm key={`knowledge-cms-lead-form-${index}`} {...adapter} />;
}

export function hasKnowledgeCmsPublicLeadFormAdapter(
  entryId: string,
): boolean {
  return entryId in adapters;
}
