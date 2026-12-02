import type { Metadata, Route } from "next";
import { notFound } from "next/navigation";
import { Phone } from "@/components/devices/Phone";
import { Browser } from "@/components/devices/Browser";
import { NeonDisc, NeonPanel, Eyebrow, Dot } from "@/components/brand/Neon";
import { CVTMark } from "@/components/brand/CVTMark";
import { Button } from "@/components/ui/Button";
import { Reveal, Float } from "@/components/ui/Reveal";
import { Fit, HoverLift, NudgeLink, Section } from "@/components/ui/Motion";
import { GoalIcon, SectionHead } from "@/components/site/Sections";
import { ScreenStrip } from "@/components/site/ScreenStrip";
import { ShotGallery } from "@/components/site/ShotGallery";
import { ProjectCard } from "@/components/site/ProjectCard";
import { apps, goals, project, projects, type Project } from "@/content/site";
import { c } from "@/lib/tokens";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = project((await params).slug);
  if (!p) return {};
  return { title: `${p.name}: ${p.line} · CVT`, description: p.summary };
}

const goalTile: Record<string, string> = { money: "linear-gradient(to top,#1A2BFF,#0A7BFF 55%,#1CCBFF)", time: c.ink, cost: "linear-gradient(to top,#0A7BFF,#1CCBFF)" };

/** Hero picture: three phones when we have screenshots, otherwise a branded panel with the client's name. */
function HeroVisual({ p }: { p: Project }) {
  const a = apps.find((x) => x.slug === p.slug);
  if (p.shots.length) {
    const site = p.shots[0], system = p.shots.find((x) => x.part !== site.part) ?? p.shots[1];
    const dark = p.bg.toLowerCase() < "#888888";
    return (
      <div className="p-5 sm:p-8" style={{ position: "relative", borderRadius: 32, background: p.bg, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url(/brand/icon-pattern.svg)", backgroundSize: "120px auto", opacity: dark ? 0.07 : 0.05 }} />
        <Float amount={6} style={{ position: "relative" }}><Browser shot={site} dark={dark} priority sizes="(max-width: 1024px) 90vw, 600px" style={{ width: "90%" }} /></Float>
        <Float amount={6} delay={0.6} style={{ position: "relative", marginTop: "-24%", marginLeft: "auto", width: "64%" }}><Browser shot={system} dark={dark} priority sizes="(max-width: 1024px) 60vw, 420px" /></Float>
      </div>
    );
  }
  if (!a) {
    return (
      <NeonPanel radius={32} style={{ minHeight: 440 }} scrim={`linear-gradient(160deg, ${p.bg}f2 0%, ${p.bg}d9 55%, rgba(26,43,255,.75) 100%)`}>
        <div className="p-9 md:p-12" style={{ minHeight: 440, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 32 }}>
          <CVTMark size={88} ridgeColor="#FFFFFF" />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Eyebrow color="#FFF">Client project</Eyebrow>
            <span style={{ font: "800 clamp(40px, 5vw, 64px)/0.95 var(--font-montserrat), sans-serif", letterSpacing: ".01em", textTransform: "uppercase" }}>{p.name}</span>
            <span style={{ font: "500 15px/1.4 var(--font-sora), sans-serif", opacity: 0.9 }}>{p.tag}</span>
          </div>
        </div>
      </NeonPanel>
    );
  }
  const [s0, s1, s2] = a.screens;
  return (
    <Fit width={660} height={640} className="mx-auto">
      <div style={{ position: "relative", width: 660, height: 640 }}>
        <NeonDisc size={620} tile={140} style={{ left: 40, top: 10 }} />
        <Float delay={0.5} style={{ position: "absolute", left: 40, top: 140 }}><Phone device="galaxy" src={s2.src} crop={a.crop} width={190} style={{ rotate: "-6deg" }} /></Float>
        <Float delay={0.9} style={{ position: "absolute", left: 380, top: 140 }}><Phone device="galaxy" src={s1.src} crop={a.crop} width={190} style={{ rotate: "6deg" }} /></Float>
        <Float style={{ position: "absolute", left: 198, top: 70 }}><Phone device="iphone" src={s0.src} crop={a.crop} width={224} /></Float>
      </div>
    </Fit>
  );
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const p = project((await params).slug);
  if (!p) notFound();
  const a = apps.find((x) => x.slug === p.slug);
  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length];
  const others = projects.filter((x) => x.slug !== p.slug && x.kind === p.kind).slice(0, 2);

  return (<>
    <Section className="container pt-6 pb-16 md:pt-10 md:pb-24" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 460px), 1fr))", gap: 40, alignItems: "center" }}>
      <Reveal style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
        <Eyebrow><NudgeLink href="/work" nudge={-3} style={{ display: "inline-block" }}>← Our work</NudgeLink>  /  {p.name}</Eyebrow>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 12px", borderRadius: 999, background: p.kind === "client" ? c.tint : c.surface, color: p.kind === "client" ? c.blue : c.ink, font: "600 12.5px/1 var(--font-sora), sans-serif" }}><Dot size={6} color={p.kind === "client" ? c.blue : c.cyan} />{p.kind === "client" ? `Built for ${p.name}` : "A product we built and run"}</span>
        <h1 style={{ margin: 0, font: "800 clamp(38px, 5.6vw, 72px)/0.98 var(--font-sora), sans-serif", letterSpacing: "-0.045em", textWrap: "balance" as never }}>{p.line}</h1>
        <p style={{ margin: 0, maxWidth: 500, font: "400 clamp(16px, 1.6vw, 18px)/1.55 var(--font-sora), sans-serif", color: c.steel }}>{p.summary}</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}><Button href="/start" dot size="lg">Start a project like this</Button>{(a || p.shots.length > 0) && <Button href="#screens" variant="secondary" size="lg">See all {p.shots.length || a?.screens.length} screens</Button>}</div>
      </Reveal>
      <Reveal delay={0.15} y={40}><HeroVisual p={p} /></Reveal>
    </Section>

    <Section as="div" style={{ background: c.darkBg, color: c.darkTitle }}>
      <div className="container grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
        {p.meta.map(([k, v], n) => <Reveal key={k} delay={n * 0.06} style={{ display: "flex", flexDirection: "column", gap: 8 }}><Eyebrow color="#8C8C8C" style={{ fontSize: 10 }}>{k}</Eyebrow><span style={{ font: "600 clamp(15px, 1.6vw, 17px)/1.3 var(--font-sora), sans-serif" }}>{v}</span></Reveal>)}
      </div>
    </Section>

    <Section className="container py-16 md:py-24 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
      <Reveal style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Eyebrow color={c.blue}>The problem</Eyebrow>
        <p style={{ margin: 0, font: "500 clamp(19px, 2vw, 23px)/1.5 var(--font-sora), sans-serif", letterSpacing: "-0.01em" }}>{p.problem}</p>
      </Reveal>
      <Reveal delay={0.08} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Eyebrow color={c.blue}>What we built</Eyebrow>
        <p style={{ margin: 0, font: "500 clamp(19px, 2vw, 23px)/1.5 var(--font-sora), sans-serif", letterSpacing: "-0.01em" }}>{p.solution}</p>
      </Reveal>
    </Section>

    <Section style={{ background: c.surface }}>
      <div className="container py-16 md:py-24" style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        <SectionHead eyebrow="What it changes" title="Where it pays for itself." />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {p.outcomes.map((o, n) => (
            <Reveal key={o.title} delay={n * 0.08} style={{ height: "100%" }}>
              <HoverLift className="p-7" style={{ height: "100%", borderRadius: 24, background: "#FFF", display: "flex", flexDirection: "column", gap: 14 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ width: 40, height: 40, borderRadius: 12, background: goalTile[o.goal], display: "grid", placeItems: "center" }}><GoalIcon goal={o.goal} size={19} /></span><Eyebrow color={c.blue}>{goals[o.goal].label}</Eyebrow></span>
                <span style={{ font: "800 22px/1.15 var(--font-sora), sans-serif", letterSpacing: "-0.025em" }}>{o.title}</span>
                <span style={{ font: "400 15px/1.6 var(--font-sora), sans-serif", color: c.steel }}>{o.body}</span>
              </HoverLift>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>

    {p.rows.length > 0 && (a || p.shots.length > 0) && (
      <div className="container flex flex-col gap-20 py-20 md:gap-28 md:py-28">
        {p.rows.map((r, n) => (
          <Section as="div" key={r.title} className="gap-10 md:gap-18" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", alignItems: "center" }}>
            <Reveal className={n % 2 ? "md:order-2" : undefined} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <span style={{ font: "800 clamp(84px, 10vw, 120px)/0.8 var(--font-sora), sans-serif", letterSpacing: "-0.06em", color: "transparent", WebkitTextStroke: "2px #1CCBFF", filter: "drop-shadow(0 0 6px rgba(28,203,255,.6))" }}>{String(n + 1).padStart(2, "0")}</span>
              <h2 style={{ margin: 0, font: "800 clamp(32px, 4vw, 44px)/1.02 var(--font-sora), sans-serif", letterSpacing: "-0.035em" }}>{r.title}</h2>
              <p style={{ margin: 0, maxWidth: 460, font: "400 clamp(16px, 1.5vw, 17px)/1.6 var(--font-sora), sans-serif", color: c.steel }}>{r.body}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{r.points.map((pt) => <span key={pt} style={{ display: "flex", alignItems: "center", gap: 12, font: "500 15px/1.4 var(--font-sora), sans-serif" }}><Dot />{pt}</span>)}</div>
            </Reveal>
            <Reveal delay={0.1} className={n % 2 ? "md:order-1" : undefined}>
              {r.shot !== undefined && p.shots[r.shot] ? (
                <HoverLift lift={4} className="p-4 sm:p-8" style={{ borderRadius: 32, background: p.bg, overflow: "hidden" }}>
                  <Browser shot={p.shots[r.shot]} dark={p.bg.toLowerCase() < "#888888"} sizes="(max-width: 768px) 92vw, 620px" />
                  <span style={{ display: "block", marginTop: 14, font: "500 13px/1.4 var(--font-sora), sans-serif", color: p.bg.toLowerCase() < "#888888" ? "rgba(255,255,255,.75)" : c.steel }}>{p.shots[r.shot].caption}</span>
                </HoverLift>
              ) : a && r.screen !== undefined ? (
                <HoverLift lift={4} className="h-[440px] md:h-[620px]" style={{ position: "relative", borderRadius: 32, background: a.bg, display: "grid", placeItems: "center", overflow: "hidden" }}>
                  <Float amount={8} delay={n * 0.4}><Phone device={a.hero} src={a.screens[r.screen].src} crop={a.crop} width={260} alt={a.screens[r.screen].caption} className="origin-center scale-[.8] md:scale-100" /></Float>
                </HoverLift>
              ) : null}
            </Reveal>
          </Section>
        ))}
      </div>
    )}

    {(a || p.shots.length > 0) && (
      <Section id="screens" className="container pb-20 md:pb-28" style={{ display: "flex", flexDirection: "column", gap: 32, scrollMarginTop: 100 }}>
        <SectionHead eyebrow="Gallery" title="Every screen, up close." />
        {p.shots.length > 0 ? <ShotGallery shots={p.shots} name={p.name} /> : a && <ScreenStrip app={a} />}
      </Section>
    )}

    <Section className="px-3 pb-16 sm:px-5 md:pb-24">
      <NeonPanel style={{ maxWidth: 1280, margin: "0 auto" }} scrim="rgba(26,43,255,.86)">
        <div style={{ padding: "clamp(36px, 6vw, 80px) clamp(28px, 6vw, 80px)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 40, flexWrap: "wrap" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 680 }}>
            <Eyebrow color="#FFF">What this means for you</Eyebrow>
            <h2 style={{ margin: 0, font: "800 clamp(28px, 3.6vw, 44px)/1.05 var(--font-sora), sans-serif", letterSpacing: "-0.035em", textWrap: "balance" as never }}>{p.forYou}</h2>
          </div>
          <Button variant="onBlue" href="/start" dot size="lg">Start a project</Button>
        </div>
      </NeonPanel>
    </Section>

    <Section className="container pb-20 md:pb-28" style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20, flexWrap: "wrap" }}>
        <SectionHead eyebrow="More work" title="Keep looking." />
        <NudgeLink href={`/work/${next.slug}` as Route} nudge={6} style={{ font: "600 15px/1 var(--font-sora), sans-serif" }}>Next: {next.name} →</NudgeLink>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
        {(others.length === 2 ? others : projects.filter((x) => x.slug !== p.slug).slice(0, 2)).map((x, n) => <Reveal key={x.slug} delay={n * 0.06}><ProjectCard p={x} /></Reveal>)}
      </div>
    </Section>
  </>);
}
