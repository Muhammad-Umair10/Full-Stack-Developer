import type { Metadata } from "next";
import Header from "../components/header";
import Footer from "../components/footer";
import CanvasBackground from "../components/ui/CanvasBackground";
import AboutPageView from "../components/about/AboutPageView";
import { getAboutPageData } from "../lib/about";
import { getHomeContent } from "../lib/siteContent";
import { getServicesData } from "../lib/services";
import { buildPageMetadata, getPageSeo } from "../lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, seo] = await Promise.all([
    getHomeContent(),
    getPageSeo("about"),
  ]);
  return buildPageMetadata(seo, { siteName: site.mainHeading });
}

export default async function AboutPage() {
  const [{ site }, { slides }, about] = await Promise.all([
    getHomeContent(),
    getServicesData(),
    getAboutPageData(),
  ]);

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-black">
      <CanvasBackground />
      <Header site={site} />
      <main className="relative z-10">
        <AboutPageView
          about={about}
          services={slides}
          brandName={site.mainHeading}
        />
      </main>
      <Footer site={site} />
    </div>
  );
}
