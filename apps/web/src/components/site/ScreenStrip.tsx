"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Phone } from "@/components/devices/Phone";
import { Gallery } from "./Gallery";
import type { AppEntry } from "@/content/site";
import { c } from "@/lib/tokens";

/** Every screen of a project as tappable thumbnails; tapping opens the full-screen gallery. */
export function ScreenStrip({ app }: { app: AppEntry }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {app.screens.map((s, i) => (
          <motion.button key={s.src} onClick={() => setOpen(i)} whileHover={{ y: -6, boxShadow: "0 0 0 3px rgba(28,203,255,.35), 0 24px 48px -24px rgba(10,123,255,.45)" }} whileTap={{ scale: 0.98 }}
            style={{ cursor: "pointer", border: `1.5px solid ${c.mist}`, padding: 0, borderRadius: 24, overflow: "hidden", background: "#FFF", textAlign: "left" }}>
            <div className="h-[340px] md:h-[420px]" style={{ position: "relative", background: app.bg, overflow: "hidden" }}>
              <Phone device={app.hero} src={s.src} crop={app.crop} width={170} alt={s.caption} style={{ position: "absolute", left: "calc(50% - 85px)", top: 36 }} />
            </div>
            <div style={{ padding: "16px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <span style={{ font: "600 14px/1.35 var(--font-sora), sans-serif", color: c.ink }}>{s.caption}</span>
              <span style={{ font: "500 10px/1 var(--font-mono), monospace", letterSpacing: ".12em", color: c.steel, flex: "none" }}>{String(i + 1).padStart(2, "0")}</span>
            </div>
          </motion.button>
        ))}
      </div>
      <Gallery app={open === null ? null : app} start={open ?? 0} onClose={() => setOpen(null)} />
    </>
  );
}
