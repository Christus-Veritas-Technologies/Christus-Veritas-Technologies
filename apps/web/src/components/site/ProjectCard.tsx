"use client";
import Link from "next/link";
import type { Route } from "next";
import { motion } from "framer-motion";
import { Phone } from "@/components/devices/Phone";
import { Browser } from "@/components/devices/Browser";
import type { Project } from "@/content/site";
import { c } from "@/lib/tokens";

const MLink = motion.create(Link);

/** The picture half of a card: phones when we have screenshots, a branded panel when we don't. */
function Visual({ p, featured }: { p: Project; featured: boolean }) {
  if (p.shots.length) {
    const site = p.shots[0], system = p.shots.find((x) => x.part !== site.part) ?? p.shots[1];
    const dark = p.bg.toLowerCase() < "#888888";
    return featured ? (<>
      <Browser shot={site} dark={dark} className="absolute top-10 left-[7%] w-[86%] sm:top-8 sm:left-[5%] sm:w-[62%]" sizes="(max-width: 640px) 90vw, 560px" />
      <Browser shot={system} dark={dark} className="absolute top-[110px] right-[5%] hidden w-[50%] sm:block" sizes="480px" />
    </>) : (
      <Browser shot={site} dark={dark} sizes="(max-width: 768px) 90vw, 400px" style={{ position: "absolute", left: "7%", top: 40, width: "86%" }} />
    );
  }
  if (!p.screens.length || !p.crop || !p.hero) {
    return (
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url(/brand/icon-pattern.svg), linear-gradient(to top, ${p.bg}, #0A7BFF 160%)`, backgroundSize: "130px auto, 100% 100%" }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${p.bg} 10%, ${p.bg}cc 60%, ${p.bg}99)` }} />
        <div style={{ position: "absolute", inset: 16, border: "2px solid rgba(255,255,255,.85)", borderRadius: 18, boxShadow: "0 0 12px rgba(28,203,255,.7), inset 0 0 10px rgba(28,203,255,.5)" }} />
        <div style={{ position: "absolute", left: 36, right: 36, bottom: 36, display: "flex", flexDirection: "column", gap: 12, color: "#FFF" }}>
          <span style={{ font: "500 10px/1 var(--font-mono), monospace", letterSpacing: ".14em", opacity: 0.85 }}>CLIENT · {p.name.toUpperCase()}</span>
          <span style={{ font: `800 ${featured ? "clamp(28px, 3.4vw, 40px)" : "clamp(24px, 2.6vw, 30px)"}/1.05 var(--font-sora), sans-serif`, letterSpacing: "-0.03em", textWrap: "balance" as never }}>{p.line}</span>
        </div>
      </div>
    );
  }
  const [a, b, d] = p.screens;
  return featured ? (<>
    <Phone className="hidden sm:block" device="galaxy" src={b.src} crop={p.crop} width={170} style={{ position: "absolute", left: "calc(50% - 270px)", top: 64, rotate: "-6deg" }} />
    <Phone className="hidden sm:block" device="galaxy" src={d.src} crop={p.crop} width={170} style={{ position: "absolute", left: "calc(50% + 100px)", top: 64, rotate: "6deg" }} />
    <Phone device="iphone" src={a.src} crop={p.crop} width={186} style={{ position: "absolute", left: "calc(50% - 93px)", top: 40 }} />
  </>) : (
    <Phone device={p.hero} src={p.screens[p.slug === "iron-sets" || p.slug === "staticwave" ? 1 : 0].src} crop={p.crop} width={170} style={{ position: "absolute", left: "calc(50% - 85px)", top: 48 }} />
  );
}

/** A portfolio card that opens the project's case study. */
export function ProjectCard({ p, featured = false }: { p: Project; featured?: boolean }) {
  return (
    <MLink href={`/work/${p.slug}` as Route} initial="rest" whileHover="hover" animate="rest"
      variants={{ rest: { y: 0, borderColor: c.mist, boxShadow: "0 0 0 0 rgba(0,0,0,0)" }, hover: { y: -6, borderColor: c.cyan, boxShadow: "0 0 0 3px rgba(28,203,255,.15), 0 28px 56px -24px rgba(10,123,255,.45)" } }}
      whileTap={{ scale: 0.99 }} style={{ textAlign: "left", borderRadius: 24, background: "#FFF", border: "1.5px solid", overflow: "hidden", display: "block", width: "100%", color: c.ink }}>
      <motion.div variants={{ rest: { scale: 1 }, hover: { scale: 1.02 } }} transition={{ duration: 0.4 }} className="h-[360px] sm:h-[400px]" style={{ position: "relative", background: p.bg, overflow: "hidden" }}>
        <Visual p={p} featured={featured} />
      </motion.div>
      <div style={{ padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ font: "700 19px/1 var(--font-sora), sans-serif" }}>{p.name}</span>
            <span style={{ padding: "5px 9px", background: p.kind === "client" ? c.tint : "#F3F5F8", color: p.kind === "client" ? c.blue : c.ink, borderRadius: 999, font: "500 9.5px/1 var(--font-mono), monospace", letterSpacing: ".1em", textTransform: "uppercase" }}>{p.tag}</span>
          </span>
          <span style={{ font: "400 14px/1.45 var(--font-sora), sans-serif", color: c.steel }}>{p.line}</span>
        </div>
        <motion.span variants={{ rest: { background: "#FFFFFF", color: c.ink, x: 0 }, hover: { background: c.blue, color: "#FFFFFF", x: 3 } }} style={{ flex: "none", width: 38, height: 38, borderRadius: "50%", border: "1.5px solid #DADDE2", display: "grid", placeItems: "center" }}>→</motion.span>
      </div>
    </MLink>
  );
}
