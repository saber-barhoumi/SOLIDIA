import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useNavigate } from "react-router-dom";
import SectionTitle from "@/components/ui/SectionTitle";
import Badge from "@/components/ui/Badge";
import ServiceMockup from "@/components/mockups";
import { featuredServices, secondaryServices } from "@/data/services";
import type { ServiceItem } from "@/types";
import "@/styles/showcase-card.css";

gsap.registerPlugin(ScrollTrigger);

/** Une carte : la maquette, puis le texte. */
const ServiceCard = ({
  service,
  featured,
  onOpen,
}: {
  service: ServiceItem;
  featured: boolean;
  onOpen: () => void;
}) => (
  <article
    className={`${featured ? "first-project-wrapper" : "project"} cursor-pointer showcase-card`}
    onClick={onOpen}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onOpen();
      }
    }}
    role="link"
    tabIndex={0}
  >
    <div className="image-wrapper sheen-card">
      <div className="sheen-content">
        <ServiceMockup kind={service.mockup} />
      </div>
    </div>

    <div className={featured ? "text-content" : "mt-4"}>
      <p className="text-clay-400 text-xs uppercase tracking-[0.15em] font-semibold mb-2">
        {service.tagline}
      </p>

      <h3 className={featured ? "text-2xl md:text-3xl lg:text-4xl font-bold mb-4" : "text-lg md:text-xl lg:text-2xl font-semibold"}>
        {service.title}
      </h3>

      <p className={`text-paper-muted ${featured ? "md:text-lg" : "text-sm mt-2"}`}>
        {service.description}
      </p>

      {service.badges.length > 0 && (
        <div className={`flex gap-2 flex-wrap ${featured ? "mt-5" : "mt-3"}`}>
          {service.badges.map((badge) => (
            <Badge key={badge}>{badge}</Badge>
          ))}
        </div>
      )}
    </div>
  </article>
);

const ServicesShowcase = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>(".showcase-card").forEach((card) => {
      gsap.fromTo(
        card,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            once: true,
            invalidateOnRefresh: true,
          },
        },
      );
    });
  }, []);

  const open = (service: ServiceItem) => {
    if (service.href) navigate(service.href);
  };

  // Deux blocs : chaque service mis en avant est accompagné de deux
  // services secondaires dans la colonne de droite.
  const groups = featuredServices.map((featured, index) => ({
    featured,
    others: secondaryServices.slice(index * 2, index * 2 + 2),
  }));

  return (
    <div id="services" ref={sectionRef} className="app-showcase">
      <div className="w-full">
        <SectionTitle
          eyebrow="Ce que vous pouvez faire depuis chez vous"
          title="Un parcours d'assurance entièrement en ligne"
        />

        {groups.map((group, index) => (
          <div
            key={group.featured.id}
            className={`showcaselayout ${index < groups.length - 1 ? "md:pb-36 pb-18" : ""}`}
          >
            <ServiceCard service={group.featured} featured onOpen={() => open(group.featured)} />

            <div className="project-list-wrapper overflow-hidden">
              {group.others.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  featured={false}
                  onOpen={() => open(service)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServicesShowcase;
