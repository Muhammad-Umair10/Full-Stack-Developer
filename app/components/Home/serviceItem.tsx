import { getServicesData } from "../../lib/services";
import ServicesCarousel from "./ServicesCarousel";

export default async function ServicesSection() {
  const { config, slides } = await getServicesData();
  return <ServicesCarousel config={config} slides={slides} />;
}
