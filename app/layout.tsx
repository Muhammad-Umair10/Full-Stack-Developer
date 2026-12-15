import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getHomeContent } from "./lib/siteContent";
import { buildPageMetadata, getPageSeo } from "./lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, seo] = await Promise.all([
    getHomeContent(),
    getPageSeo("home"),
  ]);
  const meta = buildPageMetadata(seo, { siteName: site.mainHeading });

  return {
    ...meta,
    icons: site.faviconUrl
      ? {
          icon: [{ url: site.faviconUrl }],
          shortcut: site.faviconUrl,
          apple: site.faviconUrl,
        }
      : undefined,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
