"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Tabs } from "@/components/ui/Tabs";
import { ProjectCard } from "./ProjectCard";
import { projects } from "@/content/site";

type K = "all" | "client" | "product";

/** Filterable portfolio. Every card opens that project's case study. */
export function WorkGrid() {
  const [tab, setTab] = useState<K>("all");
  const count = (k: K) => (k === "all" ? projects.length : projects.filter((p) => p.kind === k).length);
  const shown = projects.filter((p) => tab === "all" || p.kind === tab);
  return (
    <>
      <div className="container" style={{ paddingBottom: 28, minWidth: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
        <Tabs id="work" value={tab} onChange={setTab} tabs={[{ key: "all", label: "All work", count: count("all") }, { key: "client", label: "Client projects", count: count("client") }, { key: "product", label: "Our products", count: count("product") }]} />
        <span style={{ font: "500 11px/1 var(--font-mono), monospace", letterSpacing: ".1em", color: "#4A4A4A" }}>SHOWING {shown.length} OF {projects.length}</span>
      </div>
      <motion.div layout className="container grid grid-flow-row-dense grid-cols-1 gap-5 pb-20 md:grid-cols-2 md:gap-6 md:pb-28 lg:grid-cols-3" style={{ alignItems: "start" }}>
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.div layout key={p.slug} initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }} transition={{ duration: 0.45, delay: i * 0.05, ease: [0.2, 0.8, 0.2, 1] }} className={i === 0 ? "md:col-span-2" : undefined}>
              <ProjectCard p={p} featured={i === 0} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
