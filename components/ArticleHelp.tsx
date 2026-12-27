import BookingOption from "@/components/BookingOption";
import MeetSpokaneAgents from "@/components/MeetSpokaneAgents";
import Link from "next/link";
import { siteConfig, telHref } from "@/lib/site";

const topics = {
  rateNotice: {
    heading: "Would a different Medigap policy lower your bill?",
    description: "Bring your plan letter and new monthly premium. A local licensed agent can compare the policies we represent for your Spokane-area ZIP code and requested start date.",
    direction: "Keep your notice handy for the conversation. The contact form only needs enough information for us to reach you.",
  },
  careNotice: {
    heading: "Would a different Medicare plan work with your care team?",
    description: "A Spokane agent can help you compare the plans we represent using your doctors, facilities and preferred pharmacy. Have your next appointment date handy when we talk.",
    direction: "Your insurer handles requests to cover scheduled care. Ask your care team about treatment timing. Please leave medical details and member numbers off the contact form.",
  },
  providence: {
    heading: "Need help comparing coverage when your Providence plan ends?",
    description: "Our Spokane agents can help you compare the plans we represent using your doctors, prescriptions and pharmacy. New and existing clients are welcome.",
    direction: "For a question about a Providence notice or your current policy, use the member-service number on your insurance card. Our team can help with reviewing your Medicare options.",
  },
  supplement: {
    heading: "Want help reviewing your Medicare Supplement options?",
    description: "Our local licensed agents can help you review your current Supplement coverage and available options. A request for help does not enroll you in a plan or reserve the proposed Costco and SCAN product.",
    direction: "For Costco membership or an existing SCAN policy, contact those organizations directly. Our team provides independent insurance guidance.",
  },
  network: {
    heading: "Want to compare plans that include your doctors?",
    description: "Our local licensed agents can help you consider provider participation as part of a Medicare coverage review. New and existing clients are welcome; exact plan and provider details need confirmation.",
    direction: "For appointments, medical records or treatment questions, contact your care team. For a coverage decision under your current policy, contact your insurer. Existing agency clients can also ask us for insurance support.",
  },
} as const;

/** Static HTML: no overlay, delayed insertion, form gate, or extra client bundle. */
export default function ArticleHelp({
  topic,
  compact = false,
  earlyReview = false,
  action = "Request a Medicare Coverage Review",
}: {
  topic: keyof typeof topics;
  compact?: boolean;
  earlyReview?: boolean;
  action?: string;
}) {
  const copy = topics[topic];

  if (compact) {
    return (
      <aside aria-label="Local Medicare insurance help" data-article-help="compact" className="my-6 border-l-4 border-blue-600 bg-blue-50 p-4 text-base leading-7 text-slate-800">
        <p><strong>{copy.heading}</strong>{" "}<Link href="/contact#contact-form" className="font-semibold text-blue-700 underline underline-offset-2">Ask a Spokane agent to review your options</Link>. No cost or obligation.</p>
        {earlyReview && (
          <div className="mt-2">
            <p>{topic === "supplement" ? (
              <Link className="font-semibold text-blue-800 underline" href="/medicare-supplements#spokane-plan-g-n-costs">Compare currently published Plan G and N prices in Spokane</Link>
            ) : (
              <Link className="font-semibold text-blue-800 underline" href="/medicare-advantage#compare-spokane-plans">Compare Spokane County Medicare Advantage plans and hospital networks</Link>
            )}.</p>
            <div className="flex flex-wrap items-center gap-x-5">
              <MeetSpokaneAgents />
              <BookingOption requested={false} inline />
            </div>
          </div>
        )}
      </aside>
    );
  }

  return (
    <aside aria-label="Request a Medicare coverage review" data-article-help="full" className="my-8 rounded-xl border border-blue-200 bg-blue-50 p-5 text-slate-800 sm:p-6">
      <p className="text-sm font-semibold text-blue-900">Health Insurance Options LLC · Licensed independent insurance agency</p>
      <h2 className="mt-3 text-2xl font-bold text-slate-950">{copy.heading}</h2>
      <p className="mt-3 text-base leading-7">{copy.description}</p>
      <p className="mt-2 text-base leading-7">Serving Spokane and surrounding Eastern Washington communities. No cost or obligation.</p>
      <MeetSpokaneAgents />
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link href="/contact#contact-form" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-700 px-5 py-3 text-base font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          {action}
        </Link>
        <a href={telHref} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-blue-700 bg-white px-5 py-3 text-base font-semibold text-blue-800 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          Call our insurance team: {siteConfig.phone}
        </a>
      </div>
      <BookingOption requested={false} />
      <p className="mt-4 text-sm leading-6 text-slate-700">{copy.direction}</p>
    </aside>
  );
}
