import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getHomeContent } from "./lib/siteContent";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getHomeContent();
  const title = `${site.mainHeading} | ${site.primaryHeading}`;
  const description = `${site.mainHeading} is a ${site.primaryHeading.toLowerCase()} building modern web applications.`;

  return {
    title,
    description,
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
