import Link from "next/link";

const choices = [
  ["Can I change my plan now?", "Start with your current coverage, what changed and the effective date on any notice. Medicare has different rules for a move, leaving a job or losing a plan.", "/medicare-enrollment-resources", "Find the enrollment period for your situation"],
  ["I’m turning 65", "Check whether enrollment is automatic and when Part B should start. Have your current insurance end date handy.", "/turning-65-medicare-spokane", "Use the turning 65 checklist"],
  ["I’m retiring or leaving job coverage", "Ask your employer for your last day of active coverage and proof of prescription coverage. Confirm enrollment dates before dropping a plan.", "/working-past-65-medicare", "Plan the move from work coverage"],
  ["I want to keep my doctors", "Check your exact plan and year against the office where you receive care. Include your hospital, lab and any imaging center separately.", "/spokane-medicare-provider-networks", "Check Spokane provider networks"],
  ["My insurance company sent a notice", "Check whether the plan is ending, a provider is leaving or a premium is changing. Keep the effective date and any response deadline handy.", "/medicare-plan-review-spokane", "Find the next step for your notice"],
  ["I’m helping a parent", "Start with what your parent wants to keep. Before calling the insurer together, ask how your parent can authorize you to join the conversation.", "/helping-parent-with-medicare", "Use the family checklist"],
] as const;

export default function SpokaneNextSteps() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8" aria-labelledby="spokane-situation">
      <h2 id="spokane-situation" className="text-2xl font-bold leading-tight text-slate-950">Where should I start with Medicare in Spokane?</h2>
      <p className="mt-2 text-lg leading-7 text-slate-700">Choose the situation closest to yours for a first step and a local guide.</p>
      <div className="mt-5 divide-y divide-blue-100 rounded-xl border border-blue-200 bg-white px-4">
        {choices.map(([name, detail, href, label]) => (
          <details key={href} name="spokane-next-step">
            <summary className="cursor-pointer py-4 text-lg font-semibold text-blue-900">{name}</summary>
            <p className="max-w-3xl leading-7 text-slate-800">{detail}</p>
            <Link prefetch={false} href={href} className="mb-2 inline-flex min-h-12 items-center font-semibold text-blue-800 underline underline-offset-4">{label}</Link>
          </details>
        ))}
      </div>
    </section>
  );
}
