// Shared by editorial validation, the public renderer, recurring crawls and deploy checks.
// Match the migration template even if someone retained only a paragraph of it.
/** @param {string} text */
export function containsMigrationNote(text) {
  return /private migration control (?:record|note)|editorial control note only|not the public page body|not approved for CMS cutover|route parity manifest v\d+|verified static React route|rendered body is pinned to/i.test(
    text.replace(/<[^>]*>/g, " ").replace(/[`*_]+/g, "").replace(/\s+/g, " "),
  );
}
