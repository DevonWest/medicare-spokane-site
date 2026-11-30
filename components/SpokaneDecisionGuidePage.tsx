import Link from "next/link";
import ArticleHelp from "@/components/ArticleHelp";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import Disclaimer from "@/components/Disclaimer";
import PageHero from "@/components/PageHero";
import PublishedArticleBody from "@/components/PublishedArticleBody";
import { siteConfig } from "@/lib/site";
import type { SpokaneDecisionGuide } from "@/lib/spokaneDecisionGuides";

export default function SpokaneDecisionGuidePage({ guide }: { guide: SpokaneDecisionGuide }) {
  const url = siteConfig.url + guide.path;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": url + "#article",
    mainEntityOfPage: url,
    headline: guide.title,
    description: guide.description,
    datePublished: guide.published,
    dateModified: guide.published,
    author: { "@type": "Organization", name: siteConfig.legalName, url: siteConfig.url },
    publisher: { "@type": "Organization", "@id": siteConfig.url + "#organization", name: siteConfig.legalName },
    citation: guide.sources.map(source => source.url),
  };
  const crumbs = [{ href: "/", label: "Home" }, { href: "/resources", label: "Resources" }, { label: guide.title }];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <BreadcrumbSchema items={crumbs.map(crumb => ({ name: crumb.label, path: crumb.href }))} />
      <PageHero title={guide.title} subtitle={guide.answer} crumbs={crumbs} />
      <article className="mx-auto max-w-3xl px-4 py-10 text-gray-800">
        <p className="mb-7 text-sm text-slate-600">
          By {siteConfig.legalName} · Published{" "}
          <time dateTime={guide.published}>{new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(guide.published))}</time>
        </p>
        <PublishedArticleBody body={guide.body} sources={guide.sources.map(source => ({ ...source, checkedAt: guide.checked }))}>
          <ArticleHelp topic={guide.helpTopic} action={guide.action} />
        </PublishedArticleBody>
        <Link href={siteConfig.editorialStandardsPath} className="mt-5 inline-block font-semibold text-blue-800 underline">
          How we check sources and make corrections
        </Link>
      </article>
      <div className="mx-auto max-w-3xl px-4 pb-10"><Disclaimer /></div>
    </>
  );
}
