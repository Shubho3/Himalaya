import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { loadSiteContent } from "@/content/load";
import { buildMetadata } from "@/lib/seo";
import "./globals.css";

const anekLatin = localFont({
  src: "../fonts/anek-latin-variable.woff2",
  weight: "100 800",
  variable: "--font-anek-latin",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

const anekDevanagari = localFont({
  src: "../fonts/anek-devanagari-800.woff2",
  weight: "800",
  variable: "--font-anek-devanagari",
  display: "swap",
});

export function generateMetadata(): Metadata {
  return buildMetadata();
}

export default function RootLayout({ children }: { children: ReactNode }) {
  const content = loadSiteContent();
  const initialLookStyle = {
    ["--hot" as string]: content.look.hot,
    ["--sky" as string]: content.look.sky,
    ["--blue" as string]: content.look.blue,
    ["--pink" as string]: content.look.pink,
    ["--rose" as string]: content.look.rose,
    ["--ink" as string]: content.look.ink,
  };

  return (
    <html
      lang="en"
      className={`${anekLatin.variable} ${anekDevanagari.variable}`}
      style={initialLookStyle}
    >
      <body>{children}</body>
    </html>
  );
}
