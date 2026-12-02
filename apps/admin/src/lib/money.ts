/** "12.50" → 1250 cents; null when it isn't a valid amount. */
export function toCents(value: string): number | null {
  const v = value.replace(/[,\s$]/g, "");
  if (!/^\d+(\.\d{0,2})?$/.test(v)) return null;
  return Math.round(Number.parseFloat(v) * 100);
}

/** 1250 → "12.50", for pre-filling inputs. */
export const fromCents = (cents: number) => (cents / 100).toFixed(2);

/** ISO timestamp → "YYYY-MM-DD" for <input type="date">. */
export const toDateInput = (iso?: string | null) => (iso ? iso.slice(0, 10) : "");
