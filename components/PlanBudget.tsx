"use client";

import { useState } from "react";
import { annualEstimate } from "@/lib/planBudget";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (value: number) => dollars.format(value / 100);

export default function PlanBudget() {
  const [amounts, setAmounts] = useState(["", "", "", ""]);
  const totals = [annualEstimate(amounts[0], amounts[1]), annualEstimate(amounts[2], amounts[3])];
  const [a, b] = totals;
  return (
    <details className="mt-5 rounded-xl border border-blue-200 bg-white px-4">
      <summary className="cursor-pointer py-4 text-lg font-bold text-blue-900">Compare two annual cost estimates</summary>
      <p className="leading-7">Use one full year for both options. Include all plan premiums, then add your estimated share of care and prescriptions for the year, including any deductibles. Count each cost once. You can leave out costs that are the same for both.</p>
      <p className="mt-2 text-base text-slate-700">Use dollar amounts only, such as 125.50. The calculation stays on this page. Enter 0 for a cost you do not pay.</p>
      <div className="my-4 grid gap-4 sm:grid-cols-2">
        {totals.map((total, i) => (
          <fieldset key={i} className="min-w-0 rounded-lg bg-blue-50 p-4">
            <legend className="px-1 text-lg font-bold">Option {i + 1}</legend>
            {["Monthly premiums ($)", "Other yearly costs ($)"].map((name, j) => {
              const index = 2 * i + j;
              return (
                <label key={name} className="mb-3 block text-base">
                  {name}
                  <input inputMode="decimal" autoComplete="off" maxLength={10}
                    className="mt-1 block min-h-12 w-full rounded-md border border-slate-500 bg-white px-3 text-lg text-slate-950"
                    value={amounts[index]} onChange={event => {
                      const next = amounts.slice();
                      next[index] = event.target.value;
                      setAmounts(next);
                    }} />
                </label>
              );
            })}
            <p className="font-semibold">{total === null ? "Enter both dollar amounts" : money(total) + " per year"}</p>
          </fieldset>
        ))}
      </div>
      <p role="status" className="text-lg font-bold text-blue-950">
        {a !== null && b !== null && (a === b ? "Both estimates are equal." :
          "Option " + (a < b ? "1" : "2") + " costs " + money(Math.abs(a - b)) + " less over 12 months at these amounts.")}
      </p>
      <p className="mt-3 leading-7">An estimate can change with the care you use. Check provider access, drug coverage and your potential costs in a year with more care before deciding.</p>
      <button type="button" className="my-2 min-h-11 font-semibold text-blue-800 underline" onClick={() => setAmounts(["", "", "", ""])}>Clear amounts</button>
    </details>
  );
}
