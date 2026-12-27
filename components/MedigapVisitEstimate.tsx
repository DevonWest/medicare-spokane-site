"use client";

import { useState } from "react";

const dollars = (value: number) => "$" + value.toLocaleString("en-US");

export default function MedigapVisitEstimate() {
  const [office, setOffice] = useState(4);
  const [emergency, setEmergency] = useState(0);
  const copays = office * 20 + emergency * 50;
  const difference = (298 - 221) * 12 - copays;
  return (
    <details className="rounded-xl border border-blue-200 bg-white px-4">
      <summary className="cursor-pointer py-4 font-bold text-blue-900">How would different visit counts affect my Plan G and N comparison?</summary>
      <div className="space-y-4 pb-5">
        <p>Try the INA premiums above for one year. This example uses the maximum Plan N copay for each qualifying visit after the Part B deductible. Actual copays can be lower.</p>
        {([
          ["Office visits with a copay", office, setOffice, 60],
          ["Emergency visits without admission", emergency, setEmergency, 12],
        ] as const).map(([label, value, change, max]) => (
          <label key={label} className="block text-base font-semibold">
            {label} <span className="font-bold text-teal-800">({value})</span>
            <input aria-label={label} type="range" min={0} max={max} step={1} value={value}
              onChange={event => change(event.currentTarget.valueAsNumber)}
              className="block h-11 w-full cursor-pointer accent-blue-800" />
          </label>
        ))}
        <div role="status" className="rounded-lg bg-teal-50 p-4 text-teal-950">
          <p>Plan G premiums {dollars(298 * 12)}. Plan N premiums plus {dollars(copays)} in copays total {dollars(221 * 12 + copays)}.</p>
          <p className="font-bold">{difference === 0 ? "These estimates are equal." :
            `Plan ${difference > 0 ? "N" : "G"} costs ${dollars(Math.abs(difference))} less in this example.`}</p>
        </div>
        <p className="text-base leading-6">This leaves out costs shared by both plans, any Part B excess charges under Plan N, discounts and other coverage. The numbers stay on this page.</p>
        <button type="button" className="min-h-11 font-semibold text-blue-800 underline" onClick={() => { setOffice(4); setEmergency(0); }}>Reset visit counts</button>
      </div>
    </details>
  );
}
