// The CMS stores editorial Markdown. Limit edits to complete legacy phrases,
// preserving emphasis and leaving the saved revision and later copy untouched.
export function currentMedigapExamples(path: string, body: string) {
  if (path !== "/medicare-supplements") return body;
  let updated = body;
  for (const marker of ["", "**", "__"]) {
    const format = (amount: string) => marker + amount + marker;
    updated = updated
      .replaceAll(`In 2026, the Part B deductible is ${format("$283")}.`,
        `In 2027, the Part B deductible is ${format("$292")}.`)
      .replaceAll(`The deductible is ${format("$2,950 in 2026")}.`,
        `The deductible is ${format("$3,050 in 2027")}.`)
      .replaceAll(`The 2026 Part B deductible of ${format("$283")} is paid first and counts toward the $2,950.`,
        `The 2027 Part B deductible of ${format("$292")} is paid first and counts toward the $3,050.`);
  }
  return updated
    .replaceAll("until your eligible cost-sharing reaches the $2,950 deductible.",
      "until your eligible cost-sharing reaches the $3,050 deductible.")
    .replaceAll("when applicable, also counts toward the $2,950.",
      "when applicable, also counts toward the $3,050.");
}

type Source = { title: string; url: string; publisher: string; checkedAt: string };

export function currentMedigapSources(path: string, sources: readonly Source[]): readonly Source[] {
  if (path !== "/medicare-supplements") return sources;
  const legacy = "2026 Medicare Parts A & B Premiums and Deductibles";
  if (!sources.some(s => s.title === legacy)) return sources;
  const result = sources.filter(s => s.title !== legacy);
  const publisher = "Centers for Medicare & Medicaid Services";
  const checkedAt = "2026-12-26";
  for (const source of [
    { title: "2027 Medicare Parts A & B Premiums and Deductibles",
      url: "https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles" },
    { title: "Medigap high-deductible plans F, G and J",
      url: "https://www.cms.gov/medicare/health-drug-plans/medigap/f-g-j-deductible-announcements" },
  ]) {
    if (!result.some(s => s.url === source.url)) result.push({ ...source, publisher, checkedAt });
  }
  return result;
}
