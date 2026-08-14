import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionTitle from "@/components/ui/SectionTitle";
import { testimonials, type Testimonial } from "@/data/testimonials";

gsap.registerPlugin(ScrollTrigger);

/* Pastilles d'initiales. Chaque teinte porte son propre texte : la
   couleur héritée est sombre et disparaîtrait sur les fonds soutenus. */
const tones = {
  brand: "bg-brand-700 text-white border-brand-700",
  clay: "bg-clay-500 text-white border-clay-500",
  sage: "bg-sage-400 text-white border-sage-400",
} as const;

/** Initiales tirées du nom : « Amine B. » → « AB ». */
const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .replace(/\./g, "")
    .slice(0, 2)
    .toUpperCase();

const TestimonialCard = ({ testimonial }: { testimonial: Testimonial }) => (
  <figure className="testimonial-card card-border rounded-2xl p-7 md:p-8 flex flex-col gap-5 h-full">
    <blockquote className="text-paper-muted flex-1">
      <p>« {testimonial.quote} »</p>
    </blockquote>

    <figcaption className="flex items-center gap-3 pt-4 border-t border-ink-500">
      <span
        aria-hidden="true"
        className={`size-11 flex-none rounded-full border flex items-center justify-center font-display font-bold ${tones[testimonial.tone]}`}
      >
        {initials(testimonial.name)}
      </span>

      <span className="min-w-0">
        <span className="block text-paper font-medium">
          {testimonial.name} — {testimonial.city}
        </span>
        <span className="block text-paper-faint text-sm truncate">{testimonial.role}</span>
      </span>
    </figcaption>
  </figure>
);

const Testimonials = () => {
  useGSAP(() => {
    gsap.fromTo(
      ".testimonial-card",
      { y: 50, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.15,
        scrollTrigger: {
          trigger: ".testimonial-card",
          start: "top 85%",
          once: true,
          invalidateOnRefresh: true,
        },
      },
    );
  });

  return (
    <section id="temoignages" className="flex-center section-padding">
      <div className="w-full md:px-10 px-5">
        <SectionTitle eyebrow="Ils sont passés au numérique" title="Ce qu'en disent nos assurés" />

        <div className="grid-3-cols">
          {testimonials.map((testimonial) => (
            <TestimonialCard key={testimonial.name} testimonial={testimonial} />
          ))}
        </div>

        <p className="text-center text-paper-faint text-xs mt-10">
          Témoignages illustratifs — SOLIDA est un projet de démonstration.
        </p>
      </div>
    </section>
  );
};

export default Testimonials;
