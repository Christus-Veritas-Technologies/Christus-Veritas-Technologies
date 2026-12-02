/** A desktop screenshot in a browser window. `src` is the 1600px WebP; a -800 version is used on small screens. */
export type Shot = { src: string; caption: string; part: string; w: number; h: number };

export const small = (src: string) => src.replace(/\.webp$/, "-800.webp");

export function Browser({ shot, label, dark = false, priority = false, className, style, sizes = "(max-width: 768px) 100vw, 900px" }: { shot: Shot; label?: string; dark?: boolean; priority?: boolean; className?: string; style?: React.CSSProperties; sizes?: string }) {
  const bar = dark ? "#1B1F1F" : "#F3F5F8";
  return (
    <div className={className} style={{ borderRadius: 14, overflow: "hidden", background: bar, boxShadow: dark ? "0 30px 70px -30px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.14)" : "0 30px 70px -30px rgba(8,24,80,.45), 0 0 0 1px rgba(10,10,10,.08)", ...style }}>
      <div style={{ height: 30, display: "flex", alignItems: "center", gap: 6, padding: "0 12px" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 9, height: 9, borderRadius: "50%", background: c, flex: "none" }} />)}
        <span style={{ marginLeft: 10, flex: 1, minWidth: 0, maxWidth: 320, height: 18, borderRadius: 6, background: dark ? "#2A2F2F" : "#FFF", display: "flex", alignItems: "center", padding: "0 10px", font: "500 10px/1 var(--font-sora), sans-serif", color: dark ? "#A0A0A0" : "#8C8C8C", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{label ?? shot.part}</span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={shot.src} srcSet={`${small(shot.src)} 800w, ${shot.src} ${shot.w}w`} sizes={sizes} width={shot.w} height={shot.h} alt={shot.caption} loading={priority ? "eager" : "lazy"} decoding="async" style={{ display: "block", width: "100%", height: "auto" }} />
    </div>
  );
}
