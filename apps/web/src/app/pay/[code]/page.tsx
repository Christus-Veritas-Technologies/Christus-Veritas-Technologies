import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { money, date } from "@Christus-Veritas-Technologies/brand/format";

import { NeonPanel, Eyebrow, Dot } from "@/components/brand/Neon";
import { CVTMark } from "@/components/brand/CVTMark";
import { EcocashPay } from "@/components/pay/EcocashPay";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Motion";
import { company } from "@/content/site";
import { getPaymentLink } from "@/lib/api";
import { c } from "@/lib/tokens";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payment · CVT", robots: { index: false } };

const state = {
  ACTIVE: { label: "Awaiting payment", color: c.blue },
  PAID: { label: "Paid. Thank you!", color: "#1F9D55" },
  CANCELLED: { label: "This link was cancelled", color: c.error },
  EXPIRED: { label: "This link has expired", color: c.error },
} as const;

export default async function Pay({ params }: PageProps<"/pay/[code]">) {
  const { code } = await params;
  const link = await getPaymentLink(code);
  if (!link) notFound();
  const s = state[link.status];
  const open = link.status === "ACTIVE";
  const whatsapp = company.whatsapp
    ? `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(`Hi CVT, I've paid ${money(link.amount, link.currency)} for "${link.title}" (ref ${link.code}).`)}` as const
    : null;

  return (
    <Section className="grid grid-cols-1 gap-5 px-3 pb-3 sm:px-5 sm:pb-5 lg:grid-cols-[minmax(0,520px)_1fr]" style={{ minHeight: "calc(100dvh - 90px)", alignItems: "start" }}>
      <NeonPanel radius={32} scrim="linear-gradient(to bottom, rgba(26,43,255,.95) 0%, rgba(26,43,255,.82) 100%)">
        <Reveal className="px-7 py-10 md:px-14 md:py-16" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <Eyebrow color="#FFF">Payment request · ref {link.code}</Eyebrow>
          <h1 style={{ margin: 0, font: "800 clamp(32px, 4.6vw, 52px)/1 var(--font-sora), sans-serif", letterSpacing: "-0.045em", overflowWrap: "anywhere" }}>{link.title}</h1>
          <span style={{ font: "800 clamp(44px, 7vw, 72px)/0.9 var(--font-sora), sans-serif", letterSpacing: "-0.05em" }}>{money(link.amount, link.currency)}</span>
          <span style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 16px", background: "#FFF", color: s.color, borderRadius: 999, font: "600 14px/1 var(--font-sora), sans-serif" }}><Dot color={s.color} />{s.label}</span>
          {link.description && <p style={{ margin: 0, font: "400 16px/1.6 var(--font-sora), sans-serif", whiteSpace: "pre-line" }}>{link.description}</p>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, font: "500 14px/1.4 var(--font-sora), sans-serif", opacity: 0.9 }}>
            {link.invoice && <span>For invoice {link.invoice.number}</span>}
            {open && link.expiresAt && <span>Pay by {date(link.expiresAt)}</span>}
            {link.paidAt && <span>Paid on {date(link.paidAt)}</span>}
          </div>
        </Reveal>
      </NeonPanel>
      <Reveal delay={0.1} className="px-2 py-8 sm:px-6 md:py-14 lg:px-[clamp(24px,5vw,88px)]" style={{ maxWidth: 760, display: "flex", flexDirection: "column", gap: 28 }}>
        <CVTMark size={72} />
        {open ? (<>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Eyebrow>How to pay</Eyebrow>
            <h2 style={{ margin: 0, font: "800 clamp(28px, 3.6vw, 40px)/1.05 var(--font-sora), sans-serif", letterSpacing: "-0.04em" }}>Pay {money(link.amount, link.currency)} to {company.name}.</h2>
          </div>
          {link.ecocash && <EcocashPay code={link.code} amount={link.amount} currency={link.currency} latest={link.latestPayment} />}
          {/* With EcoCash on, the written details are the other way to pay; without it, they're the only way. */}
          {(!link.ecocash || link.instructions) && (<>
            {link.ecocash && <Eyebrow>Or pay another way</Eyebrow>}
            <div style={{ padding: "22px 24px", background: c.surface, border: `1.5px solid ${c.line}`, borderRadius: 20, font: "500 16px/1.65 var(--font-sora), sans-serif", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
              {link.instructions || "We'll send you payment details on WhatsApp. Reply with your reference code once you've paid."}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, font: "400 15px/1.6 var(--font-sora), sans-serif", color: c.steel }}>
              <span style={{ display: "flex", gap: 12, alignItems: "baseline" }}><Dot />Use <b style={{ color: c.ink }}>{link.code}</b> as your payment reference.</span>
              <span style={{ display: "flex", gap: 12, alignItems: "baseline" }}><Dot />Send us your proof of payment and we&apos;ll confirm it on this page.</span>
            </div>
            {whatsapp && <div><Button variant={link.ecocash ? "secondary" : "neon"} href={whatsapp} dot size="lg">I&apos;ve paid, tell CVT</Button></div>}
          </>)}
        </>) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ margin: 0, font: "800 clamp(28px, 3.6vw, 40px)/1.05 var(--font-sora), sans-serif", letterSpacing: "-0.04em" }}>{link.status === "PAID" ? "All settled." : "Nothing to pay here."}</h2>
            <p style={{ margin: 0, font: "400 16px/1.6 var(--font-sora), sans-serif", color: c.steel }}>{link.status === "PAID" ? "We've received this payment. Thank you for working with us." : "If you still need to pay, ask us for a new link."}</p>
            <div><Button variant="secondary" href="/">Back to the site</Button></div>
          </div>
        )}
      </Reveal>
    </Section>
  );
}
