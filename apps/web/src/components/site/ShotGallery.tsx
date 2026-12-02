"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Modal, CloseButton } from "@/components/ui/Overlay";
import { Browser, small, type Shot } from "@/components/devices/Browser";
import { Dot } from "@/components/brand/Neon";
import { Button } from "@/components/ui/Button";
import { c, ease } from "@/lib/tokens";

/** Desktop screenshots grouped by part (website / system), each opening a full-size viewer. */
export function ShotGallery({ shots, name }: { shots: Shot[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const parts = [...new Set(shots.map((s) => s.part))];
  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
        {parts.map((part) => (
          <div key={part} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10, font: "700 18px/1.2 var(--font-sora), sans-serif" }}><Dot />{part}<span style={{ font: "500 10.5px/1 var(--font-mono), monospace", letterSpacing: ".12em", color: c.steel }}>{shots.filter((s) => s.part === part).length} SCREENS</span></span>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shots.map((s, i) => s.part === part && (
                <motion.button key={s.src} onClick={() => setOpen(i)} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }} transition={{ duration: 0.25, ease }}
                  style={{ cursor: "zoom-in", border: "none", padding: 0, background: "transparent", textAlign: "left", display: "flex", flexDirection: "column", gap: 12 }}>
                  <Browser shot={s} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" />
                  <span style={{ font: "500 13.5px/1.4 var(--font-sora), sans-serif", color: c.steel, padding: "0 2px" }}>{s.caption}</span>
                </motion.button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <ShotViewer shots={shots} name={name} index={open} onClose={() => setOpen(null)} />
    </>
  );
}

function ShotViewer({ shots, name, index, onClose }: { shots: Shot[]; name: string; index: number | null; onClose: () => void }) {
  const [i, setI] = useState(index ?? 0);
  useEffect(() => { if (index !== null) setI(index); }, [index]);
  useEffect(() => {
    if (index === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") setI((x) => (x + 1) % shots.length); if (e.key === "ArrowLeft") setI((x) => (x + shots.length - 1) % shots.length); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [index, shots.length]);
  const s = shots[i];
  const arrow: React.CSSProperties = { width: 44, height: 44, borderRadius: "50%", background: "#FFF", border: `1.5px solid ${c.line}`, cursor: "pointer", fontSize: 18, flex: "none" };
  return (
    <Modal open={index !== null} onClose={onClose} width={1240}>
      {s && (
        <div className="p-4 md:p-7" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <span style={{ font: "500 10.5px/1 var(--font-mono), monospace", letterSpacing: ".14em", color: c.steel }}>{name.toUpperCase()} · {s.part.toUpperCase()} · {i + 1} / {shots.length}</span>
            <CloseButton onClick={onClose} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={s.src} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25, ease }}>
              <Browser shot={s} priority sizes="(max-width: 1240px) 100vw, 1200px" style={{ margin: "0 auto", maxWidth: "calc((100dvh - 270px) * 1.6)" }} />
            </motion.div>
          </AnimatePresence>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <motion.button whileTap={{ scale: 0.92 }} aria-label="Previous screen" onClick={() => setI((i + shots.length - 1) % shots.length)} style={arrow}>←</motion.button>
            <motion.button whileTap={{ scale: 0.92 }} aria-label="Next screen" onClick={() => setI((i + 1) % shots.length)} style={arrow}>→</motion.button>
            <span style={{ flex: 1, minWidth: 200, display: "flex", alignItems: "center", gap: 10, font: "600 15px/1.4 var(--font-sora), sans-serif" }}><Dot />{s.caption}</span>
            <Button href="/start" dot>Start a project like this</Button>
          </div>
          <div className="no-scrollbar" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
            {shots.map((t, k) => (
              <button key={t.src} onClick={() => setI(k)} aria-label={t.caption} style={{ flex: "none", width: 120, padding: 0, borderRadius: 8, overflow: "hidden", cursor: "pointer", border: `2px solid ${k === i ? c.cyan : "transparent"}`, boxShadow: k === i ? "0 0 10px rgba(28,203,255,.6)" : "none", background: c.surface }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={small(t.src)} alt="" loading="lazy" style={{ display: "block", width: "100%", height: "auto" }} />
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
