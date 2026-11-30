import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ReviewOptions from "@/components/ReviewOptions";
import { siteConfig } from "@/lib/site";
import { sanitizeReviewSlug } from "@/lib/reviewFlow";
import { getTeamMemberBySlug, isReviewableTeamMember } from "@/lib/team";

export const metadata: Metadata = {
  title: "Review Your Experience",
  description: "Share your experience with our Spokane Medicare team on Google or privately with our office.",
  alternates: { canonical: `${siteConfig.url}/review/rating` },
  robots: {
    index: false,
    follow: false,
  },
};

interface ReviewRatingPageProps {
  searchParams: Promise<{ agent?: string }>;
}

export default async function ReviewRatingPage({ searchParams }: ReviewRatingPageProps) {
  const { agent } = await searchParams;
  const agentSlug = sanitizeReviewSlug(agent);
  const member = agentSlug ? getTeamMemberBySlug(agentSlug) : undefined;
  const reviewableMember = member && isReviewableTeamMember(member) ? member : undefined;

  return (
    <>
      <PageHero
        title={reviewableMember ? `Share your experience with ${reviewableMember.name}` : "Share your experience"}
        subtitle="Your Google review is public. You can also send a private message directly to our Spokane office."
        crumbs={[{ href: "/", label: "Home" }, { href: "/review", label: "Review" }, { label: "Your experience" }]}
      />
      <section className="mx-auto max-w-5xl px-4 py-12">
        <ReviewOptions agentSlug={reviewableMember ? agentSlug : undefined} />
      </section>
    </>
  );
}
