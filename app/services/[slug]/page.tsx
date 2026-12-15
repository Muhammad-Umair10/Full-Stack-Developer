import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "../../components/header";
import Footer from "../../components/footer";
import CanvasBackground from "../../components/ui/CanvasBackground";
import ServicePageView from "../../components/services/ServicePageView";
import { getHomeContent } from "../../lib/siteContent";
import {
  getAllServiceSlugs,
  getServiceBySlug,
  getServicesData,
} from "../../lib/services";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getAllServiceSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [service, { site }] = await Promise.all([
    getServiceBySlug(slug),
    getHomeContent(),
  ]);

  if (!service) {
    return { title: `Service | ${site.mainHeading}` };
  }

  return {
    title: `${service.title} | ${site.mainHeading}`,
    description: service.pageSummary || service.description,
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const [service, { slides }, { site }] = await Promise.all([
    getServiceBySlug(slug),
    getServicesData(),
    getHomeContent(),
  ]);

  if (!service) notFound();

  const related = slides
    .filter((item) => item.slug !== service.slug)
    .slice(0, 4);

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-black">
      <CanvasBackground />
      <Header site={site} />
      <main className="relative z-10">
        <ServicePageView
          service={service}
          related={related}
          brandName={site.mainHeading}
        />
      </main>
      <Footer site={site} />
    </div>
  );
}
