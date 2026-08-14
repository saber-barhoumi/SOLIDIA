export interface Testimonial {
  name: string;
  role: string;
  city: string;
  quote: string;
  /** Teinte de la pastille d'initiales. */
  tone: "brand" | "clay" | "sage";
}

/**
 * Témoignages illustratifs, rendus avec des pastilles d'initiales
 * plutôt que des portraits.
 *
 * Choix assumé : associer le visage d'une personne réelle (photo de
 * banque d'images) à un nom et à des propos inventés revient à
 * fabriquer un faux témoignage. Les initiales disent la même chose
 * sans emprunter le visage de qui que ce soit — et se remplacent par
 * de vraies photos le jour où de vrais clients auront donné leur
 * accord.
 */
export const testimonials: Testimonial[] = [
  {
    name: "Amine B.",
    role: "Peugeot 208 · Tous risques",
    city: "Tunis",
    quote:
      "J'ai eu un accrochage un dimanche soir. L'assistant m'a posé les questions du constat pendant que j'attendais sur le bas-côté, et j'ai reçu le PDF signé avant même d'être rentré chez moi.",
    tone: "brand",
  },
  {
    name: "Ines T.",
    role: "Renault Clio · Tiers étendu",
    city: "Sousse",
    quote:
      "Le renouvellement m'a pris huit minutes, paiement par D17 compris. L'attestation était sur mon téléphone dans la foulée — je n'ai pas eu à poser une demi-journée pour aller en agence.",
    tone: "clay",
  },
  {
    name: "Karim M.",
    role: "Volkswagen Golf · Tous risques",
    city: "Sfax",
    quote:
      "J'étais sceptique sur l'expertise à partir de photos. Le rapport listait les pièces une par une avec le pourcentage de dégât, et un expert l'a revalidé avant l'envoi. C'était plus détaillé que ce que j'avais eu auparavant.",
    tone: "sage",
  },
];
