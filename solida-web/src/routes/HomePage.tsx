import Navbar from "@/sections/Navbar";
import Hero from "@/sections/Hero";
import ServicesShowcase from "@/sections/ServicesShowcase";
import PartnersMarquee from "@/sections/PartnersMarquee";
import WhySolida from "@/sections/WhySolida";
import ProcessTimeline from "@/sections/ProcessTimeline";
import Guarantees from "@/sections/Guarantees";
import LocalMarket from "@/sections/LocalMarket";
import Testimonials from "@/sections/Testimonials";
import Contact from "@/sections/Contact";
import Footer from "@/sections/Footer";
import useScrollTriggerRefresh from "@/hooks/useScrollTriggerRefresh";

const HomePage = () => {
  useScrollTriggerRefresh();

  return (
    <main>
      <Navbar />
      <Hero />
      <ServicesShowcase />
      <PartnersMarquee />
      <WhySolida />
      <ProcessTimeline />
      <Guarantees />
      <LocalMarket />
      <Testimonials />
      <Contact />
      <Footer />
    </main>
  );
};

export default HomePage;
