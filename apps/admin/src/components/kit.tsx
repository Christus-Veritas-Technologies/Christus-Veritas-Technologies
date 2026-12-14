"use client";
import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { motion } from "framer-motion";
import { ArrowLeft, Search } from "lucide-react";
import { Eyebrow, Dot } from "@Christus-Veritas-Technologies/brand/components/Neon";
import { Button, type ButtonVariant } from "@Christus-Veritas-Technologies/brand/components/Button";
import { Modal } from "@Christus-Veritas-Technologies/brand/components/Overlay";
import { c, ease, focusRing } from "@Christus-Veritas-Technologies/brand/tokens";

import { ApiError } from "@/lib/api";

/** Content width and gutters for every admin screen. */
export function Page({ children }: { children: React.ReactNode }) {
  return <div className="px-4 pb-16 pt-2 sm:px-6 lg:px-10 lg:pt-10" style={{ maxWidth: 1240, margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 }}>{children}</div>;
}

export function BackLink({ href, children }: { href: Route; children: React.ReactNode }) {
  return (
    <motion.span initial="rest" whileHover="hover" animate="rest" className="no-print" style={{ alignSelf: "flex-start" }}>
      <Link href={href} style={{ display: "inline-flex", alignItems: "center", gap: 8, font: "600 13px/1 var(--font-sora), sans-serif", color: c.steel }}>
        <motion.span variants={{ rest: { x: 0 }, hover: { x: -4 } }} style={{ display: "flex" }}><ArrowLeft size={15} /></motion.span>{children}
      </Link>
    </motion.span>
  );
}

/** Eyebrow + big title like the site's section heads, with actions on the right (stacked on phones). */
export function PageHeader({ eyebrow, title, accent, children, back }: { eyebrow: string; title: string; accent?: string; children?: React.ReactNode; back?: { href: Route; label: string } }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {back && <BackLink href={back.href}>{back.label}</BackLink>}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 style={{ margin: 0, font: "800 clamp(30px, 4vw, 46px)/1.02 var(--font-sora), sans-serif", letterSpacing: "-0.04em", overflowWrap: "anywhere" }}>{title} {accent && <span className="grad-text">{accent}</span>}</h1>
        </div>
        {children && <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>{children}</div>}
      </div>
    </motion.div>
  );
}

/** White panel with the site's soft border; `delay` staggers it in. */
export function Card({ children, title, action, delay = 0, pad = true, style, className }: { children: React.ReactNode; title?: string; action?: React.ReactNode; delay?: number; pad?: boolean; style?: React.CSSProperties; className?: string }) {
  return (
    <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay, ease }} className={className}
      style={{ background: "#FFF", border: `1px solid ${c.mist}`, borderRadius: 24, boxShadow: "0 18px 40px -32px rgba(10,20,80,.35)", minWidth: 0, ...style }}>
      {(title || action) && (
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "20px 22px 0" }}>
          {title && <h2 style={{ margin: 0, font: "700 17px/1.2 var(--font-sora), sans-serif", letterSpacing: "-0.02em" }}>{title}</h2>}
          {action}
        </header>
      )}
      <div style={pad ? { padding: 22 } : undefined}>{children}</div>
    </motion.section>
  );
}

/** Dashboard number tile. `tone="blue"` gives the neon gradient version. */
export function Stat({ label, value, hint, href, tone = "white", delay = 0 }: { label: string; value: string | number; hint?: string; href?: Route; tone?: "white" | "blue" | "ink"; delay?: number }) {
  const bg = tone === "blue" ? "linear-gradient(to top, #1A2BFF, #0A7BFF 55%, #1CCBFF)" : tone === "ink" ? c.ink : "#FFF";
  const fg = tone === "white" ? c.ink : "#FFF";
  const inner = (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay, ease }}
      whileHover={href ? { y: -4, boxShadow: "0 0 0 2px rgba(28,203,255,.35), 0 24px 48px -24px rgba(10,123,255,.45)" } : undefined} whileTap={href ? { scale: 0.985 } : undefined}
      style={{ height: "100%", padding: "20px 22px", borderRadius: 24, background: bg, color: fg, border: tone === "white" ? `1px solid ${c.mist}` : "none", display: "flex", flexDirection: "column", gap: 14, justifyContent: "space-between", minWidth: 0 }}>
      <Eyebrow color={tone === "white" ? c.steel : "rgba(255,255,255,.85)"}>{label}</Eyebrow>
      <span style={{ font: "800 clamp(28px, 3.4vw, 38px)/1 var(--font-sora), sans-serif", letterSpacing: "-0.04em", overflowWrap: "anywhere" }}>{value}</span>
      {hint && <span style={{ font: "500 13px/1.3 var(--font-sora), sans-serif", opacity: tone === "white" ? 1 : 0.85, color: tone === "white" ? c.steel : undefined }}>{hint}</span>}
    </motion.div>
  );
  return href ? <Link href={href} style={{ display: "block", borderRadius: 24 }}>{inner}</Link> : inner;
}

const tones = {
  blue: { bg: c.tint, fg: c.blue, dot: c.blue },
  cyan: { bg: "#E8FAFF", fg: "#0784A8", dot: c.cyan },
  green: { bg: "#EAF7EF", fg: "#1F7A45", dot: "#22A05A" },
  red: { bg: "#FFF1F1", fg: "#C4332F", dot: c.error },
  grey: { bg: c.mist, fg: c.steel, dot: c.ash },
  ink: { bg: c.ink, fg: "#FFF", dot: c.cyan },
} as const;
export type Tone = keyof typeof tones;

export function Badge({ children, tone = "grey" }: { children: React.ReactNode; tone?: Tone }) {
  const t = tones[tone];
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "6px 11px", borderRadius: 999, background: t.bg, color: t.fg, font: "600 12px/1 var(--font-sora), sans-serif", whiteSpace: "nowrap" }}><Dot size={6} color={t.dot} />{children}</span>;
}

const statusMap: Record<string, { label: string; tone: Tone }> = {
  NEW: { label: "New", tone: "cyan" }, REVIEWING: { label: "Reviewing", tone: "blue" }, ACCEPTED: { label: "Accepted", tone: "green" }, DECLINED: { label: "Declined", tone: "grey" },
  DRAFT: { label: "Draft", tone: "grey" }, SENT: { label: "Sent", tone: "blue" }, PAID: { label: "Paid", tone: "green" }, VOID: { label: "Void", tone: "red" },
  ACTIVE: { label: "Active", tone: "cyan" }, CANCELLED: { label: "Cancelled", tone: "red" }, EXPIRED: { label: "Expired", tone: "grey" },
  OPEN: { label: "Open", tone: "cyan" }, HANDLED: { label: "Handled", tone: "green" },
  PENDING: { label: "Waiting", tone: "blue" }, FAILED: { label: "Failed", tone: "red" },
};
export function StatusBadge({ status }: { status: string }) {
  const s = statusMap[status] ?? { label: status, tone: "grey" as const };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export type Column<T> = { header: string; cell: (row: T) => React.ReactNode; align?: "left" | "right"; /** Hide below this width in the table view. */ hideBelow?: "lg" | "xl" };

/**
 * Responsive list: a table from md up, stacked tappable cards on phones.
 * `mobile` picks what each card shows (title, sub line, right-hand value, badge).
 */
export function DataList<T>({ rows, columns, href, mobile, empty }: {
  rows: T[];
  columns: Column<T>[];
  /** Detail path for a row (one of this app's routes). */
  href: (row: T) => string;
  mobile: (row: T) => { title: React.ReactNode; sub?: React.ReactNode; value?: React.ReactNode; badge?: React.ReactNode };
  empty: React.ReactNode;
}) {
  if (!rows.length) return <>{empty}</>;
  const hide = (h?: "lg" | "xl") => (h === "lg" ? "hidden lg:table-cell" : h === "xl" ? "hidden xl:table-cell" : undefined);
  return (
    <>
      <div className="hidden md:block" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.header} className={hide(col.hideBelow)} style={{ textAlign: col.align ?? "left", padding: "14px 22px", font: "500 10.5px/1 var(--font-mono), monospace", letterSpacing: ".12em", textTransform: "uppercase", color: c.ash, borderBottom: `1px solid ${c.mist}`, whiteSpace: "nowrap" }}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <motion.tbody initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.03 } } }}>
            {rows.map((row, i) => (
              <Row key={i} href={href(row) as Route} label={rowLabel(mobile(row).title)}>
                {columns.map((col, j) => (
                  <td key={col.header} className={hide(col.hideBelow)} style={{ textAlign: col.align ?? "left", padding: "16px 22px", font: `${j === 0 ? 600 : 400} 14px/1.35 var(--font-sora), sans-serif`, color: j === 0 ? c.ink : c.steel, borderBottom: `1px solid ${c.mist}`, verticalAlign: "middle" }}>{col.cell(row)}</td>
                ))}
              </Row>
            ))}
          </motion.tbody>
        </table>
      </div>
      <motion.div className="md:hidden" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.04 } } }} style={{ display: "flex", flexDirection: "column" }}>
        {rows.map((row, i) => {
          const m = mobile(row);
          return (
            <motion.div key={i} variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
              <Link href={href(row) as Route} style={{ display: "flex", gap: 12, padding: "16px 18px", borderBottom: i < rows.length - 1 ? `1px solid ${c.mist}` : "none" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 7, minWidth: 0, flex: 1 }}>
                  <span style={{ font: "600 15px/1.3 var(--font-sora), sans-serif", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.title}</span>
                  {m.sub && <span style={{ font: "400 13px/1.35 var(--font-sora), sans-serif", color: c.steel, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.sub}</span>}
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, flex: "none" }}>
                  {m.value && <span style={{ font: "700 14px/1.2 var(--font-sora), sans-serif" }}>{m.value}</span>}
                  {m.badge}
                </div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </>
  );
}

const MLink = motion.create(Link);
const rowLabel = (title: React.ReactNode) => (typeof title === "string" || typeof title === "number" ? `Open ${title}` : "Open");
function Row({ href, label, children }: { href: Route; label: string; children: React.ReactNode }) {
  // A row-wide link: the first cell holds an invisible full-row anchor via the CSS below.
  return (
    <motion.tr variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }} whileHover={{ backgroundColor: c.surface }} style={{ position: "relative", cursor: "pointer" }}>
      {children}
      <td style={{ padding: 0, width: 0, border: "none" }}>
        <MLink href={href} aria-label={label} style={{ position: "absolute", inset: 0 }} />
      </td>
    </motion.tr>
  );
}

/** Pill search box in the field style; submits as you type. */
export function SearchBox({ value, onChange, placeholder = "Search" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <motion.label animate={{ borderColor: focused ? c.cyan : c.line, boxShadow: focused ? focusRing : "0 0 0 0 rgba(28,203,255,0)" }} transition={{ type: "spring", stiffness: 380, damping: 30 }}
      style={{ display: "flex", alignItems: "center", gap: 10, height: 46, padding: "0 16px", borderRadius: 999, borderWidth: 1.5, borderStyle: "solid", background: "#FFF", flex: "1 1 220px", maxWidth: 360, minWidth: 0 }}>
      <Search size={16} color={focused ? c.blue : c.ash} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} placeholder={placeholder} aria-label={placeholder}
        style={{ border: "none", outline: "none", background: "transparent", font: "400 14px/1 var(--font-sora), sans-serif", color: c.ink, width: "100%", minWidth: 0 }} />
    </motion.label>
  );
}

/** Filter pills, same look as the site's Chips. */
export function Filters<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="no-scrollbar" style={{ display: "flex", gap: 6, overflowX: "auto", maxWidth: "100%" }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <motion.button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={on} initial={false}
            animate={{ backgroundColor: on ? c.ink : "#FFFFFF", color: on ? "#FFFFFF" : c.ink, borderColor: on ? c.ink : c.line }}
            whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 380, damping: 30 }}
            style={{ flex: "none", cursor: "pointer", padding: "11px 15px", borderRadius: 999, borderWidth: 1.5, borderStyle: "solid", font: "600 13px/1 var(--font-sora), sans-serif" }}>
            {o.label}
          </motion.button>
        );
      })}
    </div>
  );
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "18px 22px", borderBottom: `1px solid ${c.mist}` }}>{children}</div>;
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease }} style={{ padding: "48px 24px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12 }}>
      <span style={{ width: 56, height: 56, borderRadius: "50%", background: c.tint, display: "grid", placeItems: "center" }}><Dot size={10} /></span>
      <span style={{ font: "700 17px/1.3 var(--font-sora), sans-serif" }}>{title}</span>
      {body && <span style={{ font: "400 14px/1.5 var(--font-sora), sans-serif", color: c.steel, maxWidth: 360 }}>{body}</span>}
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </motion.div>
  );
}

/** Shimmering placeholder rows while a query loads. */
export function Loading({ rows = 4 }: { rows?: number }) {
  return (
    <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }} aria-busy aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <motion.div key={i} animate={{ opacity: [0.45, 1, 0.45] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.12 }}
          style={{ height: 18, width: `${90 - (i % 3) * 18}%`, borderRadius: 999, background: c.mist }} />
      ))}
    </div>
  );
}

export function ErrorState({ error, retry }: { error: unknown; retry?: () => void }) {
  const notFound = error instanceof ApiError && error.status === 404;
  return <Empty title={notFound ? "Not found" : "Couldn't load this"} body={error instanceof Error ? error.message : undefined} action={retry && !notFound ? <Button variant="secondary" size="sm" onClick={retry}>Try again</Button> : undefined} />;
}

/** Label / value pairs for detail screens. */
export function Facts({ items }: { items: { label: string; value?: React.ReactNode }[] }) {
  return (
    <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "20px 24px" }}>
      {items.map((f) => (
        <div key={f.label} style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
          <dt style={{ font: "500 10.5px/1 var(--font-mono), monospace", letterSpacing: ".12em", textTransform: "uppercase", color: c.ash }}>{f.label}</dt>
          <dd style={{ margin: 0, font: "500 15px/1.45 var(--font-sora), sans-serif", color: f.value ? c.ink : c.ash, overflowWrap: "anywhere", whiteSpace: "pre-line" }}>{f.value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Button that asks first, in the site's gradient-bordered modal. */
export function ConfirmButton({ label, title, body, confirm, onConfirm, variant = "danger", busy, size = "md" }: { label: string; title: string; body: string; confirm: string; onConfirm: () => Promise<unknown> | void; variant?: ButtonVariant; busy?: boolean; size?: "sm" | "md" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} size={size} onClick={() => setOpen(true)} disabled={busy}>{label}</Button>
      <Modal open={open} onClose={() => setOpen(false)} width={460}>
        <div style={{ padding: "30px 28px 26px", display: "flex", flexDirection: "column", gap: 14 }}>
          <span style={{ font: "800 24px/1.1 var(--font-sora), sans-serif", letterSpacing: "-0.03em" }}>{title}</span>
          <span style={{ font: "400 15px/1.55 var(--font-sora), sans-serif", color: c.steel }}>{body}</span>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 10, marginTop: 10 }}>
            <Button variant="secondary" onClick={() => setOpen(false)}>Keep it</Button>
            <Button variant={variant === "danger" ? "primary" : variant} onClick={async () => { await onConfirm(); setOpen(false); }}>{confirm}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

/** Form-level error banner. */
export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <motion.p role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0, x: [0, -6, 6, -3, 3, 0] }} transition={{ duration: 0.4 }}
      style={{ margin: 0, padding: "14px 16px", borderRadius: 14, background: "#FFF5F5", border: `1.5px solid ${c.error}`, color: "#C4332F", font: "500 14px/1.4 var(--font-sora), sans-serif" }}>
      {message}
    </motion.p>
  );
}
