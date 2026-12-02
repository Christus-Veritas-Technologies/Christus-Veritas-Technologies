import type { Route } from "next";
import { Browser } from "@/components/devices/Browser";
import { Eyebrow } from "@/components/brand/Neon";
import { Button } from "@/components/ui/Button";
import { Reveal, Float } from "@/components/ui/Reveal";
import { HoverLift } from "@/components/ui/Motion";
import { GoalIcon } from "./Sections";
import { goals, type Project } from "@/content/site";
import { c } from "@/lib/tokens";

/** A client project shown big: the story on one side, their website and system on the other. */
export function ClientSpotlight({ p, flip = false }: { p: Project; flip?: boolean }) {
  const dark = p.bg.toLowerCase() < "#888888";
  const ink = dark ? "#F1F3EF" : c.ink, sub = dark ? "rgba(241,243,239,.75)" : c.steel;
  const site = p.shots[0], system = p.shots.find((x) => x.part !== site.part) ?? p.shots[1];
  return (
    <Reveal>
      <HoverLift lift={3} className="grid grid-cols-1 gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14 lg:p-14" style={{ borderRadius: 36, background: p.bg, color: ink, overflow: "hidden", alignItems: "center" }}>
        <div className={flip ? "lg:order-2" : undefined} style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start", minWidth: 0 }}>
          <Eyebrow color={dark ? "#9ED9B8" : c.blue}>Client · {p.name} · {p.tag}</Eyebrow>
          <h3 style={{ margin: 0, font: "800 clamp(28px, 3.4vw, 44px)/1.04 var(--font-sora), sans-serif", letterSpacing: "-0.035em", textWrap: "balance" as never }}>{p.line}</h3>
          <p style={{ margin: 0, font: "400 16px/1.6 var(--font-sora), sans-serif", color: sub }}>{p.summary}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
            {p.outcomes.map((o) => (
              <div key={o.title} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ width: 34, height: 34, flex: "none", borderRadius: 10, display: "grid", placeItems: "center", background: dark ? "rgba(255,255,255,.1)" : "#FFF", border: dark ? "1px solid rgba(255,255,255,.15)" : `1px solid ${c.mist}` }}><GoalIcon goal={o.goal} size={17} color={dark ? "#FFF" : c.blue} /></span>
                <span style={{ display: "flex", flexDirection: "column", gap: 3 }}><span style={{ font: "700 15px/1.25 var(--font-sora), sans-serif" }}>{o.title}</span><span style={{ font: "500 10px/1 var(--font-mono), monospace", letterSpacing: ".12em", textTransform: "uppercase", color: sub }}>{goals[o.goal].label}</span></span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", paddingTop: 4 }}>
            <Button href={`/work/${p.slug}` as Route} variant={dark ? "onBlue" : "primary"} dot>Read the case study</Button>
            <span style={{ alignSelf: "center", font: "500 13px/1.3 var(--font-sora), sans-serif", color: sub }}>{p.shots.length} screens inside</span>
          </div>
        </div>
        <div className={flip ? "lg:order-1" : undefined} style={{ position: "relative", minWidth: 0 }}>
          <Float amount={6}><Browser shot={site} dark={dark} sizes="(max-width: 1024px) 90vw, 640px" style={{ width: "88%" }} /></Float>
          <Float amount={6} delay={0.6} className="hidden sm:block" style={{ position: "relative", marginTop: "-26%", marginLeft: "auto", width: "62%" }}><Browser shot={system} dark={dark} sizes="420px" /></Float>
        </div>
      </HoverLift>
    </Reveal>
  );
}
