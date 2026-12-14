"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { money } from "@Christus-Veritas-Technologies/brand/format";

import { Dot } from "@/components/brand/Neon";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Fields";
import { c } from "@/lib/tokens";
import type { PublicPayment } from "@/lib/api";

type Props = { code: string; amount: number; currency: string; latest: PublicPayment | null };

const POLL_MS = 4_000;

/**
 * "Pay with EcoCash": sends a Paynow prompt to the payer's phone, then asks the API every few
 * seconds how it's going. Once it's paid, the page reloads to its paid state.
 */
export function EcocashPay({ code, amount, currency, latest }: Props) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  // Pick up a prompt that was sent before the page was reloaded.
  const [payment, setPayment] = useState<PublicPayment | null>(latest?.status === "PENDING" && !latest.timedOut ? latest : null);
  const [instructions, setInstructions] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const waiting = payment?.status === "PENDING" && !payment.timedOut;
  const reference = waiting ? payment.reference : null;

  useEffect(() => {
    if (!reference) return;
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/pay/${encodeURIComponent(code)}/payments/${encodeURIComponent(reference)}`, { cache: "no-store" });
        const body = (await res.json()) as { payment?: PublicPayment };
        if (stop || !body.payment) return;
        setPayment(body.payment);
        if (body.payment.status === "PAID") { router.refresh(); return; }
      } catch {
        // A dropped connection: just ask again.
      }
      if (!stop) timer.current = setTimeout(tick, POLL_MS);
    };
    timer.current = setTimeout(tick, POLL_MS);
    return () => { stop = true; if (timer.current) clearTimeout(timer.current); };
  }, [reference, code, router]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (phone.replace(/\D/g, "").length < 9) return setError("Enter your EcoCash number, like 077 123 4567");
    setSending(true);
    try {
      const res = await fetch(`/api/pay/${encodeURIComponent(code)}/ecocash`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone }) });
      const body = (await res.json().catch(() => null)) as { payment?: PublicPayment; instructions?: string | null; errors?: Record<string, string> } | null;
      if (!res.ok || !body?.payment) {
        setError(body?.errors?.phone ?? body?.errors?.form ?? "We couldn't start the payment. Please try again.");
        if (res.status === 409) router.refresh();
        return;
      }
      setInstructions(body.instructions ?? null);
      setPayment(body.payment);
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const panel: React.CSSProperties = { padding: "22px 24px", background: c.surface, border: `1.5px solid ${c.line}`, borderRadius: 20, display: "flex", flexDirection: "column", gap: 16 };
  const small: React.CSSProperties = { margin: 0, font: "400 14.5px/1.6 var(--font-sora), sans-serif", color: c.steel };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {waiting && payment ? (
        <motion.div key="waiting" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} style={panel} aria-live="polite">
          <span style={{ display: "flex", alignItems: "center", gap: 12, font: "700 18px/1.3 var(--font-sora), sans-serif" }}>
            <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.4, repeat: Infinity }} style={{ display: "inline-flex" }}><Dot color={c.blue} /></motion.span>
            Check your phone
          </span>
          <p style={small}>
            We sent an EcoCash prompt to <b style={{ color: c.ink }}>{payment.phone}</b> for {money(payment.amount, payment.currency)}. Enter your EcoCash PIN to approve it. This page updates by itself once it&apos;s paid.
          </p>
          {instructions && <p style={{ ...small, fontSize: 13.5 }}>{instructions}</p>}
          <div><Button variant="secondary" size="sm" onClick={() => setPayment(null)}>Use another number</Button></div>
        </motion.div>
      ) : (
        <motion.form key="form" noValidate onSubmit={send} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} style={panel}>
          <span style={{ font: "700 18px/1.3 var(--font-sora), sans-serif" }}>Pay {money(amount, currency)} with EcoCash</span>
          {payment && payment.status !== "PAID" && (
            <p role="alert" style={{ ...small, color: c.error }}>
              {payment.timedOut && payment.status === "PENDING"
                ? "We didn't hear back from EcoCash yet. If you approved it, this page will update once it comes through. Otherwise, try again."
                : `The last try didn't go through${payment.failureReason ? `: ${payment.failureReason.replace(/\.$/, "")}` : ""}. You can try again.`}
            </p>
          )}
          <Input label="EcoCash number" type="tel" inputMode="tel" autoComplete="tel" placeholder="077 123 4567" value={phone} onChange={(e) => { setPhone(e.target.value); setError(null); }} error={error ?? undefined} />
          <div><Button variant="neon" dot size="lg" type="submit" disabled={sending}>{sending ? "Sending prompt…" : "Pay with EcoCash"}</Button></div>
          <p style={{ ...small, fontSize: 13 }}>You&apos;ll get a prompt on your phone to approve with your PIN. Payments go through Paynow.</p>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
