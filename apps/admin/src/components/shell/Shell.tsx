"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { CVTMark } from "@Christus-Veritas-Technologies/brand/components/CVTMark";
import { Lockup } from "@Christus-Veritas-Technologies/brand/components/Lockup";
import { c, ease, gradientShort } from "@Christus-Veritas-Technologies/brand/tokens";

import { api, call } from "@/lib/api";
import { isActive, nav } from "./nav";

function useShellData() {
  const me = useQuery({ queryKey: ["me"], queryFn: () => call(api.auth.me.$get()), staleTime: 5 * 60_000 });
  const stats = useQuery({ queryKey: ["stats"], queryFn: () => call(api.stats.$get()) });
  const leads = stats.data ? stats.data.counts.newClaims + stats.data.counts.openEnquiries : 0;
  return { email: me.data?.email, leads };
}

function useSignOut() {
  const router = useRouter();
  const qc = useQueryClient();
  return async () => {
    await call(api.auth.logout.$post()).catch(() => null);
    qc.clear();
    router.replace("/login");
    router.refresh();
  };
}

function Count({ n, on }: { n: number; on: boolean }) {
  if (!n) return null;
  return <span style={{ marginLeft: "auto", minWidth: 22, height: 22, padding: "0 7px", borderRadius: 999, display: "grid", placeItems: "center", font: "600 11px/1 var(--font-sora), sans-serif", background: on ? "#FFF" : c.cyan, color: on ? c.blue : "#FFF", boxShadow: on ? "none" : "0 0 8px rgba(28,203,255,.7)" }}>{n}</span>;
}

/** Desktop sidebar: the active item gets the sliding neon pill used by the site's Tabs. */
function Sidebar({ path, email, leads, signOut }: { path: string; email?: string; leads: number; signOut: () => void }) {
  return (
    <motion.aside initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.5, ease }} className="no-print hidden lg:flex"
      style={{ position: "sticky", top: 0, height: "100dvh", width: 272, flex: "none", flexDirection: "column", gap: 28, padding: "28px 18px 20px", background: "#FFF", borderRight: `1px solid ${c.line}` }}>
      <Link href="/" aria-label="Dashboard" style={{ padding: "0 10px" }}><Lockup size={11} /></Link>
      <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {nav.map((item) => {
          const on = isActive(path, item.href);
          const Icon = item.icon;
          return (
            <motion.span key={item.href} whileHover={on ? undefined : { x: 3 }} whileTap={{ scale: 0.97 }} style={{ position: "relative" }}>
              <Link href={item.href} aria-current={on ? "page" : undefined} style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, padding: "13px 14px", borderRadius: 999, font: `${on ? 600 : 500} 14px/1 var(--font-sora), sans-serif`, color: on ? "#FFF" : c.steel }}>
                {on && <motion.span layoutId="side-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} style={{ position: "absolute", inset: 0, borderRadius: 999, background: gradientShort, boxShadow: "0 0 0 3px rgba(28,203,255,.25), 0 0 14px rgba(28,203,255,.45)" }} />}
                <Icon size={18} strokeWidth={2} style={{ position: "relative" }} />
                <span style={{ position: "relative" }}>{item.label}</span>
                {item.href === "/leads" && <span style={{ position: "relative", marginLeft: "auto", display: "flex" }}><Count n={leads} on={on} /></span>}
              </Link>
            </motion.span>
          );
        })}
      </nav>
      <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 12, padding: 14, borderRadius: 20, background: c.surface, border: `1px solid ${c.mist}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <span style={{ width: 36, height: 36, flex: "none", borderRadius: "50%", background: "#FFF", boxShadow: `inset 0 0 0 1px ${c.mist}`, display: "grid", placeItems: "center" }}><CVTMark size={28} animate={false} showIcons={false} /></span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <span style={{ font: "600 13px/1 var(--font-sora), sans-serif" }}>Admin</span>
            <span style={{ font: "400 12px/1.2 var(--font-sora), sans-serif", color: c.steel, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email ?? " "}</span>
          </div>
        </div>
        <motion.button onClick={signOut} whileHover={{ color: c.error }} whileTap={{ scale: 0.96 }} style={{ display: "flex", alignItems: "center", gap: 8, border: "none", background: "transparent", padding: 0, cursor: "pointer", font: "600 13px/1 var(--font-sora), sans-serif", color: c.steel }}>
          <LogOut size={15} /> Sign out
        </motion.button>
      </div>
    </motion.aside>
  );
}

/** Phone / tablet: glass pill bar like the site's nav, with a drop-down sheet. */
function MobileBar({ path, email, leads, signOut }: { path: string; email?: string; leads: number; signOut: () => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  const current = nav.find((n) => isActive(path, n.href));
  return (
    <header className="no-print lg:hidden" style={{ position: "sticky", top: 0, zIndex: 80, padding: 12 }}>
      <motion.div initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, ease }}
        style={{ display: "flex", alignItems: "center", gap: 10, padding: 6, background: "rgba(255,255,255,.86)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", border: "1px solid #E6E9EE", borderRadius: 999, boxShadow: "0 10px 30px -18px rgba(10,20,80,.35)" }}>
        <Link href="/" aria-label="Dashboard" style={{ width: 46, height: 46, flex: "none", borderRadius: "50%", background: "#FFF", boxShadow: "inset 0 0 0 1px #EEF0F3", display: "grid", placeItems: "center" }}><CVTMark size={38} animate={false} /></Link>
        <span style={{ font: "700 15px/1 var(--font-sora), sans-serif", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{current?.label ?? "Admin"}</span>
        {leads > 0 && !open && <Count n={leads} on={false} />}
        <motion.button whileTap={{ scale: 0.9 }} onClick={() => setOpen((o) => !o)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
          style={{ width: 46, height: 46, flex: "none", borderRadius: "50%", border: "none", background: c.pill, cursor: "pointer", display: "grid", placeItems: "center" }}>
          <span style={{ position: "relative", width: 18, height: 12 }}>
            {[0, 1, 2].map((k) => (
              <motion.span key={k} animate={open ? (k === 1 ? { opacity: 0, scaleX: 0 } : { top: 5, rotate: k === 0 ? 45 : -45 }) : { top: k * 5, rotate: 0, opacity: 1, scaleX: 1 }} transition={{ duration: 0.25, ease }}
                style={{ position: "absolute", left: 0, width: 18, height: 2, borderRadius: 2, background: c.ink }} />
            ))}
          </span>
        </motion.button>
      </motion.div>
      <AnimatePresence>
        {open && (<>
          <motion.div key="bd" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: "fixed", inset: 0, zIndex: -1, background: "rgba(10,10,10,.35)" }} />
          <motion.div key="sheet" initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: 0.98 }} transition={{ duration: 0.28, ease }}
            style={{ position: "absolute", top: 76, left: 12, right: 12, maxHeight: "calc(100dvh - 92px)", overflowY: "auto", borderRadius: 28, background: "#FFF", boxShadow: "0 40px 80px -30px rgba(10,20,80,.45), 0 0 0 1px #EEF0F3", transformOrigin: "top center" }}>
            <motion.nav initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } } }} style={{ padding: "12px 12px 4px", display: "flex", flexDirection: "column" }}>
              {nav.map((item) => {
                const on = isActive(path, item.href);
                const Icon = item.icon;
                return (
                  <motion.div key={item.href} variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0 } }}>
                    <Link href={item.href} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 14px", borderRadius: 16, background: on ? c.pill : "transparent", font: "700 20px/1 var(--font-sora), sans-serif", letterSpacing: "-0.02em" }}>
                      <Icon size={20} color={on ? c.blue : c.steel} />{item.label}
                      {item.href === "/leads" && <Count n={leads} on={false} />}
                      <span style={{ marginLeft: item.href === "/leads" && leads ? 8 : "auto", color: on ? c.blue : c.ash, fontSize: 18 }}>→</span>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.nav>
            <div style={{ margin: 12, padding: "16px 18px", borderRadius: 20, background: c.surface, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <span style={{ font: "500 13px/1.3 var(--font-sora), sans-serif", color: c.steel, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{email}</span>
              <button onClick={signOut} style={{ display: "flex", alignItems: "center", gap: 8, border: "none", background: "transparent", cursor: "pointer", font: "600 13px/1 var(--font-sora), sans-serif", color: c.error, flex: "none" }}><LogOut size={15} /> Sign out</button>
            </div>
          </motion.div>
        </>)}
      </AnimatePresence>
    </header>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { email, leads } = useShellData();
  const signOut = useSignOut();
  return (
    <div className="lg:flex" style={{ minHeight: "100dvh" }}>
      <Sidebar path={path} email={email} leads={leads} signOut={signOut} />
      <MobileBar path={path} email={email} leads={leads} signOut={signOut} />
      {/* clip (not hidden) so sticky children keep working, as on the site. */}
      <main style={{ flex: 1, minWidth: 0, overflowX: "clip" }}>{children}</main>
    </div>
  );
}
