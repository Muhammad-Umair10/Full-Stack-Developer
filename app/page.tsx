import Header from "./components/header";
import HeroSection from "./components/Home/heroSection";
import AboutUs from "./components/Home/aboutus";
import "./globals.css";
import TechnologiesMarquee from "./components/Home/technologiesMarquee";
import Services from "./components/Home/serviceItem";
import ProjectSection from "./components/Home/ProjectsSection";
import CanvasBackground from "./components/ui/CanvasBackground";
import WhyChooseUs from "./components/Home/WhyChooseUs";
import Contact from "./components/Home/ContactSection";
import Footer from "./components/footer";
import Reviews from "./components/Home/ReviewsSection"
import { getHomeContent } from "./lib/siteContent";

export default async function Home() {
  const content = await getHomeContent();

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-black">
      <CanvasBackground />
      <Header site={content.site} />
      <main id="top" className="relative z-10 w-full flex-1">
        <HeroSection hero={content.hero} slides={content.heroSlides} />
        <TechnologiesMarquee icons={content.technologies} />
        <Services />
        <AboutUs />
        <ProjectSection />
        <WhyChooseUs />
        <Reviews />
        <Contact />
        <Footer site={content.site} />
      </main>
    </div>
  );
}
