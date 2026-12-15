import type { Metadata } from "next";
import Header from "../components/header";
import Footer from "../components/footer";
import CanvasBackground from "../components/ui/CanvasBackground";
import ContactPageView from "../components/contact/ContactPageView";
import { getContactFormConfig } from "../lib/contact";
import { getHomeContent } from "../lib/siteContent";
import { buildPageMetadata, getPageSeo } from "../lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [{ site }, seo] = await Promise.all([
    getHomeContent(),
    getPageSeo("contact"),
  ]);
  return buildPageMetadata(seo, { siteName: site.mainHeading });
}

export default async function ContactPage() {
  const [{ site }, config] = await Promise.all([
    getHomeContent(),
    getContactFormConfig(),
  ]);

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-black">
      <CanvasBackground />
      <Header site={site} />
      <main className="relative z-10">
        <ContactPageView config={config} brandName={site.mainHeading} />
      </main>
      <Footer site={site} />
    </div>
  );
}
