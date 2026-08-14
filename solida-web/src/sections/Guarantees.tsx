import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionTitle from "@/components/ui/SectionTitle";
import GuaranteeIcon3D from "@/components/three/GuaranteeIcon3D";
import { guarantees } from "@/data/guarantees";
import useIsDesktop from "@/hooks/useIsDesktop";

gsap.registerPlugin(ScrollTrigger);

const Guarantees = () => {
  const isDesktop = useIsDesktop();

  useGSAP(() => {
    gsap.fromTo(
      ".guarantee-card",
      { y: 50, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: "power2.inOut",
        stagger: 0.2,
        scrollTrigger: {
          trigger: "#garanties",
          start: "top center",
          once: true,
          invalidateOnRefresh: true,
        },
      },
    );
  });

  return (
    <div
      id="garanties"
      className="band-tint flex-center w-full px-5 md:px-10 py-20 md:py-28 mt-20 md:mt-40"
    >
      <div className="w-full h-full">
        <SectionTitle
          eyebrow="Attrapez-les à la souris, elles tournent"
          title="Les garanties que vous pouvez souscrire"
        />

        <div className="tech-grid">
          {guarantees.map((guarantee) => (
            <div
              key={guarantee.name}
              className="card-border card-lift guarantee-card overflow-hidden group xl:rounded-full rounded-2xl"
            >
              <div className="tech-card-animated-bg" />

              <div className="tech-card-content">
                <div className="tech-icon-wrapper">
                  {/* Cinq canvas WebGL de plus sur un téléphone pour des
                      icônes de la taille du pouce : le SVG plat suffit. */}
                  {isDesktop ? (
                    <GuaranteeIcon3D guarantee={guarantee} />
                  ) : (
                    <img
                      src={guarantee.svgPath}
                      alt=""
                      aria-hidden="true"
                      className="w-24 h-24 object-contain"
                    />
                  )}
                </div>

                <div className="padding-x w-full">
                  <p>{guarantee.name}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Guarantees;
