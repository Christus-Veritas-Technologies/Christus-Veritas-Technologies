import type { Metadata } from "next";
import Link from "next/link";
import { ProjectForm } from "@/components/site/ProjectForm";
import { NeonPanel, Eyebrow, Dot } from "@/components/brand/Neon";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Motion";
import { company, projects } from "@/content/site";
import { c } from "@/lib/tokens";

export const metadata: Metadata = { title: "Start a project · CVT", description: "Tell us what your business needs. Free first call, a fixed quote in writing, and you approve the design before we build." };

const promises = ["A free first call, no obligation", "A fixed quote in writing before any work starts", "You see and approve every screen before we build", "Pay in stages, not all up front"];

export default function Start() {
  return (
    <Section className="grid grid-cols-1 gap-5 px-3 pb-3 sm:px-5 sm:pb-5 lg:grid-cols-[minmax(0,560px)_1fr]" style={{ minHeight: "calc(100dvh - 90px)", alignItems: "start" }}>
      <NeonPanel radius={32} scrim="linear-gradient(to bottom, rgba(26,43,255,.95) 0%, rgba(26,43,255,.82) 100%)" className="lg:sticky lg:top-24">
        <Reveal className="px-7 py-10 md:px-14 md:py-16" style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <Eyebrow color="#FFF">Start a project</Eyebrow>
          <h1 style={{ margin: 0, font: "800 clamp(36px, 5vw, 60px)/0.98 var(--font-sora), sans-serif", letterSpacing: "-0.045em" }}>Tell us what's slowing you down.</h1>
          <p style={{ margin: 0, font: "400 16px/1.6 var(--font-sora), sans-serif" }}>Four short steps, about three minutes. Rough answers are fine. We'll use them to come back with honest advice and a clear next step.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{promises.map((i) => <span key={i} style={{ display: "flex", alignItems: "center", gap: 12, font: "500 15px/1.35 var(--font-sora), sans-serif" }}><Dot />{i}</span>)}</div>
          <div style={{ padding: "18px 20px", background: "#FFF", color: c.ink, borderRadius: 18, display: "flex", flexDirection: "column", gap: 8 }}>
            <Eyebrow style={{ fontSize: 10 }}>Still deciding?</Eyebrow>
            <span style={{ font: "600 15px/1.45 var(--font-sora), sans-serif" }}>Have a look at what we've built for <Link href="/work/wd-logistics" style={{ color: c.blue }}>{company.clients[0]}</Link>, <Link href="/work/forest-creek" style={{ color: c.blue }}>{company.clients[1]}</Link> and {projects.length - 2} other projects.</span>
            <Link href="/work" style={{ font: "600 14px/1 var(--font-sora), sans-serif", color: c.blue, marginTop: 4 }}>See our work →</Link>
          </div>
        </Reveal>
      </NeonPanel>
      <Reveal delay={0.1} className="px-2 py-8 sm:px-6 md:py-14 lg:px-[clamp(24px,5vw,88px)]" style={{ maxWidth: 820 }}>
        <ProjectForm />
      </Reveal>
    </Section>
  );
}
