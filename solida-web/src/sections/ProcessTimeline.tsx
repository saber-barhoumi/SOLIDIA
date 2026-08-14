import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import GlowCard from "@/components/ui/GlowCard";
import SectionTitle from "@/components/ui/SectionTitle";
import { processSteps } from "@/data/process";

gsap.registerPlugin(ScrollTrigger);

/**
 * La frise du parcours. Le masque `.timeline` recouvre la ligne de
 * dégradé puis se rétracte au fil du défilement : la ligne semble se
 * dessiner au fur et à mesure de la lecture.
 */
const ProcessTimeline = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;

      gsap.utils.toArray<HTMLElement>(".timeline-card", root).forEach((card) => {
        gsap.fromTo(
          card,
          { xPercent: -100, opacity: 0 },
          {
            xPercent: 0,
            opacity: 1,
            transformOrigin: "left left",
            duration: 1,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: card,
              start: "top 80%",
              once: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      // Un déclencheur par étape, scrub direct — jamais de gsap.to dans onUpdate
      // (sinon une nouvelle tween à chaque frame sur tous les masques).
      gsap.utils.toArray<HTMLElement>(".timeline", root).forEach((line) => {
        gsap.fromTo(
          line,
          { scaleY: 1 },
          {
            scaleY: 0,
            transformOrigin: "bottom bottom",
            ease: "none",
            scrollTrigger: {
              trigger: line,
              start: "top center",
              end: "70% center",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>(".step-text", root).forEach((text) => {
        gsap.fromTo(
          text,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 1,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: text,
              start: "top 60%",
              once: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="parcours"
      className="w-full md:mt-40 mt-20 section-padding xl:px-0"
    >
      <div className="w-full h-full md:px-20 px-5">
        <SectionTitle
          eyebrow="De la souscription au règlement"
          title="Comment ça marche, étape par étape"
        />

        <div className="md:mt-32 relative">
          <div className="relative z-50 xl:space-y-32 space-y-10">
            {processSteps.map((step) => (
              <div key={step.step} className="exp-card-wrapper">
                <div className="xl:w-2/6">
                  <GlowCard step={step} />
                </div>

                <div className="xl:w-4/6">
                  <div className="flex items-start">
                    <div className="timeline-wrapper">
                      <div className="timeline" />
                      <div className="gradient-line w-1 h-full" />
                    </div>

                    <div className="step-text flex xl:gap-20 md:gap-10 gap-5 relative z-20">
                      <div className="timeline-logo">
                        <img
                          src={step.iconPath}
                          alt=""
                          aria-hidden="true"
                          className="md:size-9 size-5 opacity-85"
                        />
                      </div>

                      <div>
                        <h3 className="font-semibold text-2xl md:text-3xl">{step.title}</h3>
                        <p className="my-4 text-paper-muted">⏱ {step.duration}</p>

                        <p className="text-brand-500 italic">Ce qui se passe concrètement</p>
                        <ul className="list-disc ms-5 mt-4 flex flex-col gap-4 text-paper-muted">
                          {step.details.map((detail) => (
                            <li key={detail}>{detail}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessTimeline;
