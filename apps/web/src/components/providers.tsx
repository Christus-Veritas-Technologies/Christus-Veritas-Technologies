"use client";

import { MotionConfig } from "framer-motion";
import { Toaster } from "@Christus-Veritas-Technologies/ui/components/sonner";

import { ThemeProvider } from "./theme-provider";

// The CVT brand is light mode only (see docs/CVT-Brief.md), so the theme is forced.
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" forcedTheme="light" disableTransitionOnChange>
      {/* "user": respect the OS reduce-motion setting (transforms snap, fades stay). */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
      <Toaster richColors />
    </ThemeProvider>
  );
}
