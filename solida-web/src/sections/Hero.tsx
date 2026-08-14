import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { heroWords } from "@/data/hero";
import Button from "@/components/ui/Button";
import StatsCounter from "./StatsCounter";
import HeroScene from "@/components/three/HeroScene";
import { AttestationMockup } from "@/components/mockups";
import useIsDesktop from "@/hooks/useIsDesktop";

const Hero = () => {
  const isDesktop = useIsDesktop();

  useGSAP(() => {
    gsap.fromTo(
      ".hero-text h1",
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.2, duration: 1, ease: "power2.inOut" },
    );
  });

  return (
    <section id="hero" className="relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="/illustrations/hero-bg.svg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-left-top"
        />
      </div>

      <div className="hero-layout">
        <header className="flex flex-col justify-center md:w-full w-screen md:px-20 px-5">
          <div className="flex flex-col gap-7">
            <div className="hero-badge text-paper-muted">
              <p>Assurance auto · Tunisie</p>
            </div>

            <div className="hero-text">
              <h1>
                <span className="slide">
                  <span className="wrapper">
                    {heroWords.map((word, index) => (
                      <span key={`${word.text}-${index}`} className="slide-item">
                        <img
                          src={word.iconPath}
                          alt=""
                          aria-hidden="true"
                          className="md:size-11 size-7 md:p-2 p-1 rounded-full bg-brand-100 flex-none"
                        />
                        {word.text}
                      </span>
                    ))}
                  </span>
                </span>
              </h1>
              <h1>sans jamais</h1>
              <h1>passer en agence</h1>
            </div>

            <p className="text-paper-muted md:text-xl max-w-xl relative z-10 pointer-events-none">
              SOLIDA digitalise tout le parcours : souscription en ligne, constat
              rempli par un assistant IA, expertise des dégâts à partir de photos.
              Le tout en dinars, en français ou en arabe.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                text="Assurer mon véhicule"
                className="md:w-72 md:h-16 w-60 h-12"
                scrollTo="contact"
              />
            </div>
          </div>
        </header>

        <figure>
          <div className="hero-3d-layout cursor-grab" style={{ touchAction: "pan-y" }}>
            {/* Rendu conditionnel et non masquage CSS : sur mobile la
                scène ne doit pas être montée du tout. On y montre
                l'attestation, qui est justement l'écran qu'on consulte
                au téléphone. */}
            {isDesktop ? (
              <div className="w-full h-full">
                <HeroScene />
              </div>
            ) : (
              <div className="w-full h-[46vh] flex items-center justify-center mt-16">
                <AttestationMockup />
              </div>
            )}
          </div>
        </figure>
      </div>

      <StatsCounter />
    </section>
  );
};

export default Hero;
