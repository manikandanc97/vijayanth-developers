import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { getSiteSettings } from "@/lib/content";
import "./globals.css";

/*
 * Single type family. Archivo's width axis (wdth 62–125) lets headings run
 * slightly expanded, like lettering on an architectural title block, while body
 * copy stays at normal width. See docs/DESIGN_SYSTEM.md → Typography.
 */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(settings.siteUrl),
    title: settings.seo.title,
    description: settings.seo.description,
  };
}

export const viewport: Viewport = {
  themeColor: "#faf6ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
