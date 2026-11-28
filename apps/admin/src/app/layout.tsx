import type { Metadata } from "next";
import { JetBrains_Mono, Montserrat, Sora } from "next/font/google";

import "../index.css";
import Providers from "@/components/providers";

// Same type system as the public site (apps/web/src/app/layout.tsx).
const sora = Sora({ variable: "--font-sora", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["500"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["400", "800"] });

export const metadata: Metadata = {
  title: { default: "CVT Admin", template: "%s · CVT Admin" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sora.variable} ${mono.variable} ${montserrat.variable}`}>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
