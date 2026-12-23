// Only replace the specific superseded snippets. A later editor's wording always wins.
const replacements: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "part-d": {
    "Medicare Part D in Spokane | 2026 Drug Plan Guide": "Medicare Part D in Spokane | 2027 Drug Plan Guide",
    "Compare 2026 Medicare Part D costs, formularies, pharmacies, drug restrictions, enrollment rules, Extra Help, and payment options in Spokane.":
      "Compare 2026 and 2027 Medicare Part D costs, covered drugs, pharmacy prices and Extra Help in Spokane.",
    "A practical 2026 Spokane guide to Medicare Part D formularies, pharmacies, costs, enrollment, penalties, Extra Help, and the Medicare Prescription Payment Plan.":
      "Compare 2026 and 2027 prescription costs in Spokane. Check drug lists, pharmacies, enrollment, penalties, Extra Help and the Medicare Prescription Payment Plan.",
  },
  "enrollment-resources": {
    "Medicare Enrollment Resources in Spokane | 2026 Guide": "Medicare Enrollment Resources in Spokane | 2027 Guide",
  },
  "medicare-supplements": {
    "Compare Medicare Supplement plans in Spokane, including Plan G, Plan N and High-Deductible G, 2026 costs, enrollment rights and Washington rules.":
      "Compare 2027 Plan G, Plan N and high-deductible Plan G premiums in Spokane, with Washington enrollment rules and examples of out-of-pocket costs.",
  },
};

export function guideSnippet(entryId: string, original: string) {
  const changes = replacements[entryId];
  return changes && Object.hasOwn(changes, original) ? changes[original] : original;
}
