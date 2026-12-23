// Parse decimal dollars as integer cents so partial values and fractional cents
// never turn into a misleading $0 estimate. No values are submitted or stored.
function cents(raw: string) {
  if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(raw.trim())) return null;
  const [dollars, fraction = ""] = raw.trim().split(".");
  return Number(dollars) * 100 + Number(fraction.padEnd(2, "0"));
}

export function annualEstimate(monthly: string, other: string) {
  const premium = cents(monthly);
  const yearly = cents(other);
  return premium === null || yearly === null ? null : 12 * premium + yearly;
}
