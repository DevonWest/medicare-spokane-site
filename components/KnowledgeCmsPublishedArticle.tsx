import { currentMedigapExamples, currentMedigapSources } from "@/lib/medigapYear";
import SpokaneGuideUpdate from "@/components/SpokaneGuideUpdate";
import { guideSnippet } from "@/lib/guideYear";
import Link from "next/link";
import PublishedArticleBody from "@/components/PublishedArticleBody";
import Disclaimer from "@/components/Disclaimer";
import KnowledgePageEnhancements from "@/components/KnowledgePageEnhancements";
import LeadForm from "@/components/LeadForm";
import MedicarePlanNavigation, { planNavigationPaths } from "@/components/MedicarePlanNavigation";
import SpokaneMedigapCosts from "@/components/SpokaneMedigapCosts";
import SpokaneDecisionGuide from "@/components/SpokaneDecisionGuide";
import { hasPrivateArticleCopy, isKnowledgeCmsReviewExpired, type KnowledgeCmsArticle } from "@/lib/knowledgeCms";
import { resolveCurrentEditorialReviewerVerification, resolveVerifiedEditorialReviewer } from "@/lib/editorial";
import { getTeamMemberProfilePath } from "@/lib/team";
import { getKnowledgeEntryByPath } from "@/lib/knowledgeCenter";
import { publicArticleForm } from "@/lib/knowledgeCmsLeadFormOptions";
import { LEAD_SOURCES, type LeadSource } from "@/lib/leadSources";
import { siteConfig, telHref } from "@/lib/site";

function leadSourceForPath(path: string): LeadSource {
  const candidate = path.replace(/^\//, "");
  return (LEAD_SOURCES as readonly string[]).includes(candidate)
    ? (candidate as LeadSource)
    : "unknown";
}

function getArticleReview(article: KnowledgeCmsArticle, now = new Date()) {
  const review = article.review;
  if (
    article.status !== "published" || !review?.reviewedBy || !review.decisionNote?.trim() || !article.publication ||
    !Number.isFinite(Date.parse(review.reviewedAt)) || !Number.isFinite(Date.parse(article.publication.publishedAt)) ||
    /migration record|parity evidence|shadow.parity/i.test(review.decisionNote) ||
    isKnowledgeCmsReviewExpired(review, now) ||
    Date.parse(review.reviewedAt) > Math.min(now.getTime(), Date.parse(article.publication.publishedAt))
  ) return null;
  const verification = resolveCurrentEditorialReviewerVerification(review.reviewerAgentSlug, now);
  if (
    !verification || verification.id !== review.reviewerVerificationId ||
    verification.verifiedAt > review.reviewedAt.slice(0, 10)
  ) return null;
  const person = resolveVerifiedEditorialReviewer(review.reviewerAgentSlug, verification.id, now);
  if (!person?.active) return null;
  return { person, reviewedAt: review.reviewedAt };
}

function ArticleReview({ article }: { article: KnowledgeCmsArticle }) {
  const review = getArticleReview(article);
  if (!review) return null;
  const { person } = review;
  const date = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles", dateStyle: "long",
  }).format(new Date(review.reviewedAt));
  return (
    <p className="mb-7 text-base text-slate-600">
      Reviewed by <Link className="font-semibold text-blue-800 underline" href={getTeamMemberProfilePath(person)}>
        {person.name}
      </Link>, {person.title}, on <time dateTime={review.reviewedAt}>{date}</time>.
    </p>
  );
}

export default function KnowledgeCmsPublishedArticle({
  article,
  path,
}: {
  article: KnowledgeCmsArticle;
  path: string;
}) {
  // The route normally selects the verified backup before reaching this component.
  if (hasPrivateArticleCopy(article)) return null;
  const entry = getKnowledgeEntryByPath(path);
  const form = entry && publicArticleForm(entry.id);
  const healthInsurance = entry?.categoryId === "health-insurance";
  return (
    <div
      data-knowledge-cms-article={article.id}
      data-knowledge-cms-revision={article.audit.revision}
    >
      <section className="bg-gradient-to-br from-blue-800 to-blue-600 px-4 py-16 text-white">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-blue-200">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/resources" className="hover:text-white">
              Resources
            </Link>
            <span className="mx-2">/</span>
            <span>{article.title}</span>
          </nav>
          <div className="max-w-4xl">
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
              {article.title}
            </h1>
            <p className="mt-5 max-w-3xl text-xl leading-8 text-blue-100">
              {guideSnippet(entry?.id ?? "", article.summary)}
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a
                href={telHref}
                className="inline-flex items-center justify-center rounded-lg bg-white px-7 py-3 text-lg font-semibold text-blue-800 transition-colors hover:bg-blue-50"
              >
                Call {siteConfig.phone}
              </a>
              <Link
                href="#cms-article-help"
                className="inline-flex items-center justify-center rounded-lg border border-blue-300 bg-blue-900 px-7 py-3 text-lg font-semibold text-white transition-colors hover:bg-blue-950"
              >
                {healthInsurance ? "Request Health Insurance Help" : "Request Local Help"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SpokaneGuideUpdate path={path} />
      {path === "/medicare-supplements" ? <SpokaneMedigapCosts /> : null}

      <div className="bg-white px-4 py-14 sm:py-16">
        <article data-cms-content="article" className="mx-auto max-w-3xl text-gray-800">
          <ArticleReview article={article} />
          <PublishedArticleBody body={currentMedigapExamples(path, article.body)} sources={currentMedigapSources(path, article.sources)} />
        </article>
      </div>

      {(planNavigationPaths as readonly string[]).includes(path) ? (
        <MedicarePlanNavigation currentPath={path} />
      ) : null}

      <SpokaneDecisionGuide path={path} />

      <section id="cms-article-help" className="border-y border-blue-100 bg-blue-50 px-4 py-14">
        <div
          id={path === "/medicare-plan-review-spokane" ? "plan-review-form" : undefined}
          className="mx-auto max-w-3xl scroll-mt-4"
        >
          <LeadForm
            {...(form ?? {
              source: leadSourceForPath(path),
              heading: "Request Local Help",
              subheading: "Share a few details and a licensed local agent can help you understand the options we represent.",
              showMessage: true,
              publicForm: true,
            })}
          />
        </div>
      </section>

      <section className="bg-white px-4 py-12">
        <div className="mx-auto max-w-3xl">
          <Disclaimer />
        </div>
      </section>

      <KnowledgePageEnhancements
        currentPath={path}
        includeCmsParityContent
      />
    </div>
  );
}
