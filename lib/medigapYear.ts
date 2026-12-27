// The CMS stores editorial Markdown. Only update known legacy wording in this
// guide, never the saved revision, unrelated dollar amounts or later copy.
export function currentMedigapExamples(path: string, body: string) {
  if (path !== "/medicare-supplements") return body;
  return body
    .replaceAll("In 2026, the Part B deductible is $283.", "In 2027, the Part B deductible is $292.")
    .replaceAll("The deductible is $2,950 in 2026.", "The deductible is $3,050 in 2027.")
    .replaceAll("The 2026 Part B deductible of $283 is paid first and counts toward the $2,950.",
      "The 2027 Part B deductible of $292 is paid first and counts toward the $3,050.")
    .replaceAll("until your eligible cost-sharing reaches the $2,950 deductible.",
      "until your eligible cost-sharing reaches the $3,050 deductible.")
    .replaceAll("when applicable, also counts toward the $2,950.",
      "when applicable, also counts toward the $3,050.");
}
