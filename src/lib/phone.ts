/** Normalizes +7 / 8 / spaces / dashes to 11 digits starting with 7; null if not a KZ number. */
export function normalizeKzPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (digits.length === 10) digits = `7${digits}`;
  return /^7[67]\d{9}$/.test(digits) ? digits : null;
}

/** Live input mask: whatever the user types becomes "+7 7XX XXX XX XX". */
export function maskKzPhone(raw: string): string {
  // Typing or pasting "+7…" after the prefilled "+7 " starts the number over from that "+".
  const restart = raw.lastIndexOf("+");
  if (restart > 0 && !/\d/.test(raw.slice(restart))) return "+"; // keep the "+" while it is being typed
  let digits = (restart > 0 ? raw.slice(restart) : raw).replace(/\D/g, "");
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (!digits.startsWith("7")) digits = `7${digits}`;
  let d = digits.slice(1);
  // The field starts as "+7 ", and many people still type the old 8 prefix after it.
  // No KZ number starts with 8 after the country code, so that 8 is dropped.
  if (d.startsWith("8")) d = d.slice(1);
  d = d.slice(0, 10);
  const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean);
  return parts.length ? `+7 ${parts.join(" ")}` : "+7 ";
}

export const formatKzPhone = (digits: string) =>
  `+7 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
