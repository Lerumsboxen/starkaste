import type { Metadata, Viewport } from "next";
import { Archivo, Barlow, Barlow_Condensed, Bebas_Neue, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import "@/styles/tokens.css";
import "@/styles/components.css";
import "./globals.css";

// Typsnitten från designsystemet. Variablerna heter som i tokens.json (type.families).
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-mono" });
const lbxDisplay = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-lbx-display" });
const lbxUi = Barlow_Condensed({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-lbx-ui" });
const lbxBody = Barlow({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-lbx-body" });

export const metadata: Metadata = {
  title: { default: "Starkaste", template: "%s · Starkaste" },
  description: "Träning, kost och hälsa för alla. Powered by Lerumsboxen.",
  // Sajten är inte publik än. Ta bort när vi lanserar.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f4f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1114" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [display, body, mono, lbxDisplay, lbxUi, lbxBody].map((f) => f.variable).join(" ");
  return (
    <html lang="sv" className={fonts}>
      <body>{children}</body>
    </html>
  );
}
