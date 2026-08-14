import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { advantages } from "@/data/advantages";

gsap.registerPlugin(ScrollTrigger);

/**
 * Bandeau blanc pleine largeur, en colonnes séparées par des filets.
 *
 * Pas de cartes ici, volontairement : sur une surface blanche, des
 * cartes blanches ne se détacheraient de rien. Le contraste de surface
 * avec le reste de la page suffit à isoler le bloc, et les filets
 * verticaux séparent les trois arguments sans ajouter de châssis.
 */
const WhySolida = () => {
  useGSAP(() => {
    gsap.fromTo(
      ".advantage-item",
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.15,
        scrollTrigger: {
          trigger: ".advantage-item",
          start: "top 85%",
          once: true,
          invalidateOnRefresh: true,
        },
      },
    );
  });

  return (
    <section className="band w-full padding-x-lg py-20 md:py-28 mt-20 md:mt-40">
      <div className="mx-auto max-w-7xl grid md:grid-cols-3 gap-y-12 md:gap-y-0">
        {advantages.map(({ iconPath, title, description }, index) => (
          <article
            key={title}
            className={`advantage-item flex flex-col gap-4 md:px-8 ${
              index === 0 ? "md:pl-0" : "md:border-l md:border-ink-500"
            } ${index === advantages.length - 1 ? "md:pr-0" : ""}`}
          >
            <div className="size-12 flex items-center justify-center rounded-xl bg-brand-100">
              <img src={iconPath} alt="" aria-hidden="true" className="size-7" />
            </div>

            <h3 className="text-paper text-xl md:text-2xl font-semibold">{title}</h3>
            <p className="text-paper-muted leading-relaxed">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default WhySolida;
