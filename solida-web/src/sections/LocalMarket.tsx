import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const points = [
  {
    title: "Le constat tunisien, à l'identique",
    body: "Même découpage, mêmes cases, même format bilingue arabe/français que le formulaire papier que vous connaissez.",
  },
  {
    title: "Des prix de pièces d'ici",
    body: "Le chiffrage s'appuie sur un barème du marché tunisien, avec la distinction entre pièces d'origine et adaptables.",
  },
  {
    title: "Le dinar, pas l'euro",
    body: "D17, Flouci, Paymee, Konnect et les cartes de la Monétique Tunisie. Aucun détour par une passerelle étrangère.",
  },
  {
    title: "Vos données restent encadrées",
    body: "Traitement conforme au Code des Assurances et à la loi n° 2004-63 sur la protection des données personnelles.",
  },
];

/**
 * Bande d'ancrage local. C'est l'argument que ne peut pas copier une
 * plateforme d'assurance générique importée : le produit est calé sur
 * les usages et le cadre réglementaire tunisiens.
 */
const LocalMarket = () => {
  useGSAP(() => {
    gsap.fromTo(
      ".local-photo",
      { scale: 1.12, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".local-band",
          start: "top 85%",
          once: true,
          invalidateOnRefresh: true,
        },
      },
    );

    gsap.fromTo(
      ".local-point",
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        ease: "power2.out",
        stagger: 0.12,
        scrollTrigger: {
          trigger: ".local-band",
          start: "top 75%",
          once: true,
          invalidateOnRefresh: true,
        },
      },
    );
  });

  return (
    <section className="local-band section-padding">
      <div className="w-full md:px-10 px-0">
        <div className="relative rounded-2xl overflow-hidden border border-ink-500">
          {/* Photo de fond */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              src="/images/tunis-street.jpg"
              alt="Avenue Habib Bourguiba à Tunis"
              className="local-photo w-full h-full object-cover"
            />
            {/* Double voile clair : le texte est sombre, il lui faut une
                surface pâle et assez opaque. Le dégradé laisse la photo
                respirer à droite, là où il n'y a pas de texte. */}
            <div className="absolute inset-0 bg-ink-800/88" />
            <div className="absolute inset-0 bg-linear-to-r from-ink-800 via-ink-800/85 to-ink-800/45" />
          </div>

          <div className="relative z-10 p-8 md:p-14 lg:p-20">
            <p className="text-clay-400 text-xs uppercase tracking-[0.18em] font-semibold mb-4">
              Conçu ici, pour ici
            </p>

            <h2 className="text-3xl md:text-5xl font-bold max-w-2xl mb-6">
              Une plateforme calée sur le marché tunisien
            </h2>

            <p className="text-paper-muted md:text-lg max-w-2xl mb-12">
              Digitaliser l'assurance auto en Tunisie ne consiste pas à traduire
              une plateforme étrangère. Le constat, les prix des pièces, les
              moyens de paiement et le cadre légal sont différents — SOLIDA part
              de ces contraintes-là.
            </p>

            <div className="grid sm:grid-cols-2 gap-x-10 gap-y-8 max-w-3xl">
              {points.map((point) => (
                <div key={point.title} className="local-point">
                  <h3 className="text-paper font-semibold text-lg mb-2 flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 rounded-full bg-clay-400 flex-none"
                    />
                    {point.title}
                  </h3>
                  <p className="text-paper-muted text-sm leading-relaxed ps-6">{point.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocalMarket;
