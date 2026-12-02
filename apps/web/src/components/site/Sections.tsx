import { Eyebrow, Dot } from "@/components/brand/Neon";
import { CVTMark } from "@/components/brand/CVTMark";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { HoverLift, Section } from "@/components/ui/Motion";
import { goals, steps, whatsappHref, type Goal } from "@/content/site";
import { c } from "@/lib/tokens";

const h2: React.CSSProperties = { margin: 0, font: "800 clamp(32px, 4.4vw, 54px)/1.02 var(--font-sora), sans-serif", letterSpacing: "-0.04em", textWrap: "balance" as never };

export function SectionHead({ eyebrow, title, accent, light = false }: { eyebrow: string; title: string; accent?: string; light?: boolean }) {
  return (
    <Reveal style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 700 }}>
      <Eyebrow color={light ? "#8C8C8C" : c.steel}>{eyebrow}</Eyebrow>
      <h2 style={h2}>{title} {accent && <span className="grad-text">{accent}</span>}</h2>
    </Reveal>
  );
}

/** Small icon for each goal: an up arrow (money), a clock (time), a shield (cost). */
export function GoalIcon({ goal, size = 22, color = "#FFF" }: { goal: Goal; size?: number; color?: string }) {
  const p = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {goal === "money" && (<><path {...p} d="M4 17l6-6 4 4 6-7" /><path {...p} d="M14 8h6v6" /></>)}
      {goal === "time" && (<><circle {...p} cx="12" cy="12" r="8" /><path {...p} d="M12 8v4l3 2" /></>)}
      {goal === "cost" && (<><path {...p} d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" /><path {...p} d="M9 12l2 2 4-4" /></>)}
    </svg>
  );
}

const goalBg: Record<Goal, string> = {
  money: "linear-gradient(to top,#1A2BFF,#0A7BFF 55%,#1CCBFF)",
  time: c.ink,
  cost: "linear-gradient(to top,#0A7BFF,#1CCBFF)",
};

/** Make money / save time / save money: the three reasons people hire us. */
export function Outcomes() {
  const order: Goal[] = ["money", "time", "cost"];
  return (
    <Section className="container py-16 md:py-24" style={{ display: "flex", flexDirection: "column", gap: 48 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap" }}>
        <SectionHead eyebrow="Why businesses hire us" title="Good software earns its keep." accent="Ours has to." />
        <p style={{ margin: 0, maxWidth: 360, font: "400 15px/1.6 var(--font-sora), sans-serif", color: c.steel }}>Before we build anything, we ask one question: how will this make you money, save you time, or save you money? If we can't answer it, we'll tell you.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {order.map((g, i) => (
          <Reveal key={g} delay={i * 0.08} style={{ height: "100%" }}>
            <HoverLift className="p-7 md:p-8" style={{ height: "100%", borderRadius: 28, background: "#FFF", border: `1.5px solid ${c.mist}`, display: "flex", flexDirection: "column", gap: 18 }}>
              <span style={{ width: 48, height: 48, borderRadius: 14, background: goalBg[g], display: "grid", placeItems: "center", boxShadow: g === "money" ? "0 0 14px rgba(28,203,255,.45)" : "none" }}><GoalIcon goal={g} /></span>
              <Eyebrow color={c.blue}>{goals[g].label}</Eyebrow>
              <span style={{ font: "800 clamp(24px, 2.4vw, 28px)/1.08 var(--font-sora), sans-serif", letterSpacing: "-0.03em" }}>{goals[g].title}</span>
              <span style={{ font: "400 15px/1.6 var(--font-sora), sans-serif", color: c.steel }}>{goals[g].body}</span>
            </HoverLift>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/** How a project runs, start to finish. */
export function Process() {
  return (
    <Section className="pt-6 pb-16 md:pb-26">
      <div className="container" style={{ display: "flex", flexDirection: "column", gap: 56 }}>
        <SectionHead eyebrow="How it works" title="No surprises." accent="Here's exactly what happens." />
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <HoverLift lift={3} style={{ width: 44, height: 44, flex: "none", borderRadius: "50%", background: "linear-gradient(to top,#1A2BFF,#0A7BFF)", color: "#FFF", display: "grid", placeItems: "center", font: "800 17px/1 var(--font-sora), sans-serif", boxShadow: i === steps.length - 1 ? "0 0 0 4px #FFF, 0 0 0 6.5px #1CCBFF, 0 0 14px 6px rgba(28,203,255,.45)" : "none" }}>{s.n}</HoverLift>
                {i < steps.length - 1 && <span className="hidden lg:block" style={{ flex: 1, height: 2, borderRadius: 2, background: `linear-gradient(90deg, ${c.blue}, ${c.mist})` }} />}
              </div>
              <span style={{ font: "700 19px/1.25 var(--font-sora), sans-serif" }}>{s.title}</span>
              <span style={{ font: "400 14.5px/1.55 var(--font-sora), sans-serif", color: c.steel }}>{s.body}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function FinalCTA({
  title = "Something costing you time or money?",
  accent = "Let's fix it.",
  body = "Tell us what's not working. You'll get honest advice and a clear next step, even if the answer is that you don't need us.",
}: { title?: string; accent?: string; body?: string }) {
  return (
    <Section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="px-5 md:px-7" style={{ position: "relative", maxWidth: 1280, margin: "0 auto", borderRadius: 36, overflow: "hidden", background: c.surface, paddingTop: "clamp(56px, 8vw, 104px)", paddingBottom: "clamp(56px, 8vw, 104px)", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 24 }}>
        <div style={{ position: "absolute", left: "50%", top: -260, width: 520, height: 520, marginLeft: -260, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(10,123,255,.18), rgba(10,123,255,0))" }} />
        <CVTMark size={140} />
        <Reveal><h2 style={{ position: "relative", margin: 0, maxWidth: 900, font: "800 clamp(36px, 5.2vw, 68px)/1 var(--font-sora), sans-serif", letterSpacing: "-0.045em", textWrap: "balance" as never }}>{title} <span className="grad-text">{accent}</span></h2></Reveal>
        <Reveal delay={0.08}><p style={{ position: "relative", margin: 0, maxWidth: 500, font: "400 clamp(16px, 1.5vw, 17px)/1.55 var(--font-sora), sans-serif", color: c.steel }}>{body}</p></Reveal>
        <Reveal delay={0.16} style={{ position: "relative", display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}><Button href="/start" dot size="lg">Start a project</Button><Button variant="secondary" size="lg" href={whatsappHref}>Chat on WhatsApp</Button></Reveal>
      </div>
    </Section>
  );
}

export { Dot };
