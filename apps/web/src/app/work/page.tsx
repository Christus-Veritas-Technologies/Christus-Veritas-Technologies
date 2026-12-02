import type { Metadata } from "next";
import { WorkGrid } from "@/components/site/WorkGrid";
import { Eyebrow } from "@/components/brand/Neon";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Motion";
import { FinalCTA } from "@/components/site/Sections";
import { projects } from "@/content/site";
import { c } from "@/lib/tokens";

export const metadata: Metadata = { title: "Our work · CVT", description: "Case studies from Christus Veritas Technologies: client systems and products we built, with the real screens and what each one changes for the business." };

export default function Work() {
  const total = String(projects.length).padStart(2, "0");
  return (<>
    <Section className="container pt-10 pb-10 md:pt-16" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 48, alignItems: "end" }}>
      <Reveal style={{ display: "flex", flexDirection: "column", gap: 18 }}><Eyebrow>Our work</Eyebrow><h1 style={{ margin: 0, font: "800 clamp(44px, 7vw, 88px)/0.95 var(--font-sora), sans-serif", letterSpacing: "-0.05em" }}>Proof,<br /><span className="grad-text">not promises.</span></h1></Reveal>
      <Reveal delay={0.12} className="justify-start md:justify-end" style={{ display: "flex", alignItems: "flex-end", gap: 20, flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: 180, height: 180, flex: "none" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", backgroundImage: "url(/brand/icon-pattern.svg), linear-gradient(to top,#1A2BFF,#0A7BFF 55%,#1CCBFF)", backgroundSize: "70px auto, 100% 100%" }} />
          <div style={{ position: "absolute", inset: -8, border: "2.4px solid #1CCBFF", borderRadius: "50%", boxShadow: "0 0 8px rgba(28,203,255,.8)" }} />
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#FFF", textAlign: "center" }}><div><div style={{ font: "800 64px/1 var(--font-sora), sans-serif", letterSpacing: "-0.04em" }}>{total}</div><div style={{ font: "500 9px/1 var(--font-mono), monospace", letterSpacing: ".14em", marginTop: 6 }}>PROJECTS</div></div></div>
        </div>
        <p style={{ margin: 0, maxWidth: 280, font: "400 15px/1.6 var(--font-sora), sans-serif", color: c.steel }}>Systems we built for clients and products we run ourselves. Open any project to see the problem, what we built, and what it changes for the business.</p>
      </Reveal>
    </Section>
    <Section as="div"><WorkGrid /></Section>
    <FinalCTA title="Like what you see?" accent="Yours is next." body="Tell us what your business needs. We'll show you the closest thing we've built and how we'd shape it around you." />
  </>);
}
