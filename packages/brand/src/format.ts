/** Formats whole cents as money, e.g. 145000 → "$1,450.00" (USD) or "ZWG 1,450.00". */
export function money(cents: number, currency = "USD") {
  const amount = (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return currency === "USD" ? `$${amount}` : `${currency} ${amount}`;
}

/** "28 Nov 2026" for an ISO string or Date; "—" when empty. */
export function date(value?: string | Date | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** "2 h ago", "3 d ago" or the date, for activity feeds. */
export function ago(value: string | Date) {
  const s = (Date.now() - new Date(value).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return date(value);
}
