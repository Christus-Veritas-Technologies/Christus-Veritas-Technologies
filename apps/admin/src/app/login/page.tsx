import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "./LoginForm";
import { NeonPanel, Eyebrow, Dot } from "@Christus-Veritas-Technologies/brand/components/Neon";
import { Lockup } from "@Christus-Veritas-Technologies/brand/components/Lockup";
import { Reveal } from "@Christus-Veritas-Technologies/brand/components/Reveal";

export const metadata: Metadata = { title: "Sign in" };

const points = ["Review $100-offer applications", "Bill customers with invoices", "Share payment links on WhatsApp"];

export default function Login() {
  return (
    <main className="grid grid-cols-1 gap-3 p-3 sm:gap-5 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]" style={{ minHeight: "100dvh", background: "#FFF" }}>
      <NeonPanel radius={32} scrim="linear-gradient(to bottom, rgba(26,43,255,.95) 0%, rgba(26,43,255,.82) 100%)" className="hidden lg:block">
        <Reveal className="px-14 py-16" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 40, minHeight: "calc(100dvh - 40px)" }}>
          <Eyebrow color="#FFF">CVT · Admin</Eyebrow>
          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            <h1 style={{ margin: 0, font: "800 clamp(40px, 4.6vw, 64px)/0.98 var(--font-sora), sans-serif", letterSpacing: "-0.045em", maxWidth: 560 }}>Run the studio from one place.</h1>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {points.map((p) => <span key={p} style={{ display: "flex", alignItems: "center", gap: 12, font: "500 15px/1.3 var(--font-sora), sans-serif" }}><Dot />{p}</span>)}
            </div>
          </div>
          <span style={{ font: "500 13px/1.4 var(--font-sora), sans-serif", opacity: 0.8 }}>Christus Veritas Technologies · Mutare, Zimbabwe</span>
        </Reveal>
      </NeonPanel>
      <Reveal delay={0.1} className="px-4 py-10 sm:px-10 lg:px-14" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 36, width: "100%", maxWidth: 560, margin: "0 auto" }}>
        <Lockup size={13} animate />
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Eyebrow>Admin sign in</Eyebrow>
          <h2 style={{ margin: 0, font: "800 clamp(32px, 4vw, 44px)/1 var(--font-sora), sans-serif", letterSpacing: "-0.04em" }}>Welcome <span className="grad-text">back.</span></h2>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </Reveal>
    </main>
  );
}
