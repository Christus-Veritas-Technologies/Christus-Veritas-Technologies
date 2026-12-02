import type { Route } from "next";
import { Phone } from "@/components/devices/Phone";
import { NeonDisc, Eyebrow, Dot } from "@/components/brand/Neon";
import { CVTMark } from "@/components/brand/CVTMark";
import { Button } from "@/components/ui/Button";
import { Reveal, Float } from "@/components/ui/Reveal";
import { Fit, NudgeLink, Section } from "@/components/ui/Motion";
import { Accordion } from "@/components/ui/Accordion";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ClientSpotlight } from "@/components/site/ClientSpotlight";
import { FinalCTA, Outcomes, Process, SectionHead } from "@/components/site/Sections";
import { apps, faqs, projects, services } from "@/content/site";
import { c } from "@/lib/tokens";

const app = (s: string) => apps.find((a) => a.slug === s)!;

export default function Home() {
  const pos = app("smm-pos"), dv = app("designvantage"), iron = app("iron-sets");
  const clients = projects.filter((p) => p.kind === "client");
  const products = projects.filter((p) => p.kind === "product");
  return (<>
    <Section className="container py-8 md:pt-12 md:pb-10" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 440px), 1fr))", gap: 40, alignItems: "center" }}>
      <Reveal style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", border: "1.5px solid #1CCBFF", borderRadius: 999, boxShadow: "0 0 10px rgba(28,203,255,.35)" }}><Dot size={6} /><Eyebrow color={c.ink} style={{ fontSize: 10.5, letterSpacing: ".12em" }}>Software development · Mutare, Zimbabwe</Eyebrow></div>
        <h1 style={{ margin: 0, font: "800 clamp(40px, 6.4vw, 84px)/0.98 var(--font-sora), sans-serif", letterSpacing: "-0.045em" }}>Software that <span className="grad-text">pays for itself.</span></h1>
        <p style={{ margin: 0, maxWidth: 520, font: "400 clamp(16px, 1.6vw, 18px)/1.55 var(--font-sora), sans-serif", color: c.steel }}>We build apps, websites and business systems that bring in more customers and take the busywork off your desk. Don't take our word for it. Every screen on this site is something we built.</p>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}><Button href="/start" dot size="lg">Start a project</Button><Button href="/work" variant="secondary" size="lg">See our work</Button></div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", paddingTop: 6, font: "500 10.5px/1.7 var(--font-mono), monospace", letterSpacing: ".1em", color: c.steel }}>
          <span>FREE FIRST CALL</span><span style={{ width: 4, height: 4, borderRadius: "50%", background: c.line }} /><span>FIXED QUOTE</span><span style={{ width: 4, height: 4, borderRadius: "50%", background: c.line }} /><span>YOU APPROVE THE DESIGN FIRST</span>
        </div>
      </Reveal>
      <Reveal delay={0.15} y={40}>
        <Fit width={620} height={620} className="mx-auto">
          <div style={{ position: "relative", width: 620, height: 620 }}>
            <NeonDisc size="98%" tile={130} style={{ left: "4%", top: "2%" }} />
            <Float delay={0.4} style={{ position: "absolute", left: "5%", top: "24%" }}><Phone device="galaxy" src={pos.screens[0].src} crop={pos.crop} width={170} style={{ rotate: "-6deg" }} /></Float>
            <Float delay={0.8} style={{ position: "absolute", right: "3%", top: "24%" }}><Phone device="galaxy" src={iron.screens[0].src} crop={iron.crop} width={170} style={{ rotate: "6deg" }} /></Float>
            <Float style={{ position: "absolute", left: "50%", top: "10%", marginLeft: -100 }}><Phone device="iphone" src={dv.screens[0].src} crop={dv.crop} width={200} /></Float>
          </div>
        </Fit>
      </Reveal>
    </Section>

    <Section as="div" className="container pt-2 pb-14" style={{ display: "flex", alignItems: "center", gap: "16px 28px", flexWrap: "wrap" }}>
      <Eyebrow style={{ fontSize: 11, letterSpacing: ".12em" }}>Clients include</Eyebrow>
      {clients.map((p) => <NudgeLink key={p.slug} href={`/work/${p.slug}` as Route} nudge={3} style={{ font: "800 17px/1 var(--font-montserrat), sans-serif", letterSpacing: ".02em", textTransform: "uppercase" }}>{p.name}</NudgeLink>)}
      <span className="hidden sm:block" style={{ flex: 1, minWidth: 40, height: 1, background: c.mist }} /><Eyebrow style={{ fontSize: 11, letterSpacing: ".12em" }}>{projects.length} projects shipped</Eyebrow>
    </Section>

    <Section className="py-16 md:py-24" style={{ background: c.surface }}>
      <div className="container" style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap" }}>
          <SectionHead eyebrow="Our work" title="Don't take our word for it." accent="Look at the work." />
          <p style={{ margin: 0, maxWidth: 380, font: "400 15px/1.6 var(--font-sora), sans-serif", color: c.steel }}>Real systems running real businesses. Open any project to see every screen, the problem it solves and what it changes.</p>
        </div>
        {clients.map((p, i) => <ClientSpotlight key={p.slug} p={p} flip={i % 2 === 1} />)}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", paddingTop: 24 }}>
          <Reveal style={{ display: "flex", flexDirection: "column", gap: 10 }}><Eyebrow>Products we built and run</Eyebrow><span style={{ font: "800 clamp(24px, 2.6vw, 32px)/1.1 var(--font-sora), sans-serif", letterSpacing: "-0.03em" }}>Apps people use every day.</span></Reveal>
          <p style={{ margin: 0, maxWidth: 380, font: "400 15px/1.6 var(--font-sora), sans-serif", color: c.steel }}>We build our own products too. It keeps our skills sharp, and every one of them shows the kind of app we can build for you.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3" style={{ alignItems: "start" }}>
          {products.slice(0, 3).map((p, i) => <Reveal key={p.slug} delay={i * 0.06}><ProjectCard p={p} /></Reveal>)}
        </div>
        <Reveal style={{ display: "flex", justifyContent: "center" }}><Button href="/work" variant="secondary" size="lg">See all {projects.length} projects</Button></Reveal>
      </div>
    </Section>

    <Outcomes />

    <Section className="py-16 md:py-26" style={{ background: c.darkBg, color: c.darkTitle }}>
      <div className="container" style={{ display: "flex", flexDirection: "column", gap: 48 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap" }}><SectionHead light eyebrow="What we build" title="Pick the problem." accent="We'll build the fix." /><CVTMark size={120} ridgeColor="#FFFFFF" /></div>
        <div>{services.map((s, i) => (
          <Reveal key={s.slug} delay={i * 0.05}>
            <NudgeLink href={`/services#${s.slug}`} nudge={8} color={c.white} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "12px 40px", padding: "30px 0", borderTop: "1px solid #232727", alignItems: "baseline" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}><span style={{ font: "500 11px/1 var(--font-mono), monospace", letterSpacing: ".12em", color: c.cyan }}>{s.n}</span><span style={{ font: "800 clamp(26px, 3vw, 36px)/1.05 var(--font-sora), sans-serif", letterSpacing: "-0.03em" }}>{s.name}</span></div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}><span style={{ font: "400 16px/1.55 var(--font-sora), sans-serif", color: c.darkBody }}>{s.body}</span><span style={{ font: "500 10.5px/1.5 var(--font-mono), monospace", letterSpacing: ".08em", color: "#8C8C8C", textTransform: "uppercase" }}>Built for: {s.proof}</span></div>
            </NudgeLink>
          </Reveal>
        ))}</div>
      </div>
    </Section>

    <div className="pt-16 md:pt-24"><Process /></div>

    <Section className="container py-16 md:py-26" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: 48, alignItems: "start", borderTop: `1px solid ${c.mist}` }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}><SectionHead eyebrow="Straight answers" title="What people ask before they hire us." /><p style={{ margin: 0, maxWidth: 380, font: "400 15px/1.6 var(--font-sora), sans-serif", color: c.steel }}>Anything else, just ask. We'd rather answer a question now than have you guess.</p></div>
      <Accordion items={faqs} />
    </Section>
    <FinalCTA />
  </>);
}
