import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "@/sections/Navbar";
import Footer from "@/sections/Footer";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ServiceMockup from "@/components/mockups";
import { services } from "@/data/services";

/** Page de détail d'un service, atteinte en cliquant une carte de la vitrine. */
const ServiceDetailPage = () => {
  const { serviceId } = useParams<{ serviceId: string }>();
  const service = services.find((s) => s.id === serviceId);

  // Arriver en bas d'une page qu'on vient d'ouvrir est désorientant.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [serviceId]);

  if (!service) {
    return (
      <main>
        <Navbar />
        <section className="min-h-dvh flex-col-center gap-6 px-5">
          <h1 className="text-4xl font-semibold text-center">Ce service n'existe pas</h1>
          <p className="text-paper-muted text-center max-w-md">
            Le lien que vous avez suivi ne correspond à aucun service SOLIDA.
          </p>
          <Link
            to="/"
            className="px-5 py-3 rounded-lg bg-clay-500 text-white font-medium"
          >
            Revenir à l'accueil
          </Link>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main>
      <Navbar />

      <section className="pt-36 md:pt-44 padding-x-lg">
        <div className="max-w-6xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-paper-muted hover:text-paper transition-colors mb-8 text-sm"
          >
            <span aria-hidden="true">←</span> Tous les services
          </Link>

          <p className="text-clay-400 text-sm uppercase tracking-[0.15em] font-semibold mb-3">
            {service.tagline}
          </p>

          <h1 className="text-4xl md:text-6xl font-bold max-w-4xl mb-6">
            {service.title}
          </h1>

          <p className="text-paper-muted text-lg md:text-xl max-w-2xl mb-6">
            {service.description}
          </p>

          <div className="flex gap-2 flex-wrap mb-12">
            {service.badges.map((badge) => (
              <Badge key={badge}>{badge}</Badge>
            ))}
          </div>

          <div className="h-[55vh] min-h-96 rounded-2xl overflow-hidden border border-ink-500">
            <ServiceMockup kind={service.mockup} />
          </div>

          <div className="my-16 md:my-24 flex flex-col items-center gap-6 text-center">
            <h2 className="text-2xl md:text-4xl font-semibold max-w-2xl">
              Prêt à assurer votre véhicule&nbsp;?
            </h2>
            <p className="text-paper-muted max-w-lg">
              Un devis prend moins de dix minutes et n'engage à rien.
            </p>
            <Link to="/#contact" className="md:w-72 w-60 block">
              <Button text="Obtenir un devis" className="w-full md:h-16 h-12" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default ServiceDetailPage;
