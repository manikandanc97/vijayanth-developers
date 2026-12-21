import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { BrandPreloader } from "@/components/shared/brand-preloader";
import { NavigationProgress } from "@/components/shared/navigation-progress";
import { getSiteSettings } from "@/lib/data/content";
import "./globals.css";

/*
 * Stitch Soft Architectural Luxury typography:
 * Cormorant Garamond for editorial display/section headings (normal + italic)
 * and Inter for UI titles, body copy, labels, and tabular numerals.
 */
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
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
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <BrandPreloader />
        <NavigationProgress />
        {children}
      </body>
    </html>
  );
}
