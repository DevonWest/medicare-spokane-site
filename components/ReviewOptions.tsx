import Link from "next/link";
import { getPrivateFeedbackPath, GOOGLE_REVIEW_URL } from "@/lib/reviewFlow";

export default function ReviewOptions({ agentSlug }: { agentSlug?: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={GOOGLE_REVIEW_URL}
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
      >
        Write a Google review
      </a>
      <Link
        href={getPrivateFeedbackPath(agentSlug)}
        className="inline-flex min-h-12 items-center justify-center rounded-xl border border-blue-700 px-5 py-3 font-semibold text-blue-700 hover:bg-blue-50"
      >
        Send private feedback
      </Link>
    </div>
  );
}
