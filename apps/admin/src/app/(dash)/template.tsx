"use client";
import { motion, useReducedMotion } from "framer-motion";
import { ease } from "@Christus-Veritas-Technologies/brand/tokens";

/** Re-mounts on every navigation, so each screen fades and rises in (same as the public site). */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <motion.div initial={{ opacity: 0, y: 18, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }} transition={{ duration: 0.5, ease }}>
      {children}
    </motion.div>
  );
}
