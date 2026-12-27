"use client";

import { useState } from "react";
import { type CountyPlan, findSpokanePlans, spokanePlans } from "../lib/spokaneMarket";

const statusText = {
  added: "First appears in the 2027 county list",
  ended: "Termination or nonrenewal",
  expanded: "Renewal with a larger service area",
  reduced: "Renewal with a smaller service area",
  consolidated: "Consolidated renewal",
  multiple: "Both termination and consolidation records",
  renewed: "Renewal",
};

function PlanRow({ plan }: { plan: CountyPlan }) {
  const { id, before, after, status, destinations } = plan;
  return (
    <li className="py-4 leading-7">
      <p className="font-semibold text-slate-950">
        <span className="mr-2 inline-block font-mono text-base text-blue-900">{id}</span>
        {before && after ? "Both years" : before ? "2026 only" : "2027 only"}
      </p>
      <p>{after ?? before}</p>
      {before && after && before !== after && <p>Listed in 2026 as {before}</p>}
      <p className={status === "ended" || status === "multiple" ? "font-semibold text-amber-900" : "font-semibold text-slate-700"}>
        {statusText[status]}
      </p>
      {status === "ended" && <p>CMS lists no successor here. Check your notice for the reason, deadline and drug coverage.</p>}
      {status === "reduced" && <p>Ask the insurer to verify your address, even when a plan appears in the county list.</p>}
      {destinations && (
        <div className="mt-2 border-l-4 border-blue-300 pl-3">
          <p>CMS links this code to the following 2027 {destinations.length > 1 ? "plans" : "plan"}. Check your notice to see what applies to you.</p>
          {destinations.map((code) => (
            <p key={code} className="mt-1 font-medium">{code} · {spokanePlans.find((p) => p.id.startsWith(code))?.after}</p>
          ))}
        </div>
      )}
    </li>
  );
}

export default function SpokanePlanLookup() {
  const [query, setQuery] = useState("");
  const filtering = Boolean(query.trim());
  const matches = findSpokanePlans(query);
  const rows = (
    <ul className="divide-y divide-slate-200">
      {matches.map((plan) => <PlanRow key={plan.id} plan={plan} />)}
    </ul>
  );

  return (
    <div className="mt-6 rounded-2xl border border-blue-200 bg-white p-4 text-slate-800 sm:p-6">
      <h3 className="text-xl font-bold text-slate-950">What happened to my plan?</h3>
      <p className="mt-2 leading-7">
        Find the public plan code on your notice. A plan can keep its code even if a doctor leaves the network or costs change.
      </p>
      <div className="mt-4 [@media(scripting:none)]:hidden">
        <label htmlFor="spokane-code" className="block font-semibold">Plan name or public plan code</label>
        <p id="spokane-code-hint" className="my-2 leading-6">
          Search stays on this page. Leave out your Medicare number, member ID and personal details.
        </p>
        <div className="flex gap-2">
          <input type="search" id="spokane-code" aria-describedby="spokane-code-hint"
            placeholder="Try H3805-034 or SCAN" value={query} onChange={(event) => setQuery(event.target.value)}
            maxLength={100} autoComplete="off" spellCheck={false} autoCorrect="off"
            className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-500 px-3 text-base placeholder:text-gray-600 focus-visible:outline-2 focus-visible:outline-blue-700" />
          <button type="button" className="min-h-12 rounded-lg border border-blue-300 px-3 font-semibold text-blue-900 hover:bg-blue-50"
            onClick={() => setQuery("")}>Clear</button>
        </div>
      </div>
      <noscript>Browse the full list below to check the plan code printed on your notice.</noscript>
      <p className="mt-3 leading-6" role="status">
        {filtering && (matches.length ? `${matches.length} matching plan code${matches.length === 1 ? "" : "s"}` :
          "No match in these Spokane County lists. Check the spelling, year and county or call the insurer. A missing result alone does not mean a plan ended.")}
      </p>
      {filtering ? rows : (
        <details>
          <summary className="cursor-pointer py-3 font-semibold text-blue-800 underline underline-offset-4">
            Browse all {spokanePlans.length} public codes across both years
          </summary>
          {rows}
        </details>
      )}
    </div>
  );
}
