import { partners } from "@/data/partners";
import type { PartnerItem } from "@/types";

const PartnerChip = ({ partner }: { partner: PartnerItem }) => (
  <div className="flex-none flex-center marquee-item">
    <div
      className={`px-5 py-3 rounded-lg border w-full text-center ${
        partner.kind === "paiement"
          ? "border-ink-500 bg-ink-700 text-paper"
          : "border-ink-500/60 bg-transparent text-paper-faint"
      }`}
    >
      <span className="font-display font-semibold text-sm md:text-base whitespace-nowrap">
        {partner.name}
      </span>
    </div>
  </div>
);

/**
 * Bandeau défilant : la liste est rendue deux fois d'affilée pour que
 * la boucle CSS (translation de -50 % de la piste) se referme sans trou.
 */
const PartnersMarquee = () => (
  <section aria-label="Moyens de paiement et cadre réglementaire" className="md:my-20 my-8 relative">
    <p className="text-center text-paper-faint text-sm mb-6 px-5">
      Paiements acceptés en dinars tunisiens · plateforme conforme au Code des
      Assurances et à la loi 2004-63
    </p>

    <div className="gradient-edge" />
    <div className="gradient-edge" />

    <div className="marquee h-24">
      <div className="marquee-box md:gap-8 gap-4">
        {partners.map((partner, index) => (
          <PartnerChip key={`a-${index}`} partner={partner} />
        ))}
        {partners.map((partner, index) => (
          <PartnerChip key={`b-${index}`} partner={partner} />
        ))}
      </div>
    </div>
  </section>
);

export default PartnersMarquee;
