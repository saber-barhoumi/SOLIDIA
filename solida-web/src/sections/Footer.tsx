import { Facebook, Instagram, Linkedin, MessageCircle } from "lucide-react";
import BrandLogo from "@/components/ui/BrandLogo";
import { siteMeta } from "@/data/navigation";

const socials = [
  { label: "Facebook", href: "https://facebook.com", Icon: Facebook },
  { label: "Instagram", href: "https://instagram.com", Icon: Instagram },
  { label: "LinkedIn", href: "https://linkedin.com", Icon: Linkedin },
  { label: "WhatsApp", href: "https://wa.me/21671000000", Icon: MessageCircle },
];

const columns = [
  {
    title: "Assurance",
    links: ["Responsabilité civile", "Tous risques", "Bris de glace", "Vol & incendie"],
  },
  {
    title: "Services",
    links: ["Constat assisté par IA", "Expertise sur photos", "Attestation temporaire", "Espace client"],
  },
  {
    title: "Informations",
    links: ["Mentions légales", "Conditions générales", "Protection des données", "Nous rejoindre"],
  },
];

const Footer = () => (
  <footer className="footer">
    <div className="border-t border-ink-500 pt-12">
      <div className="grid md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-10 pb-12">
        <div className="flex flex-col gap-4">
          <div className="text-paper text-xl">
            <BrandLogo />
          </div>
          <p className="text-sm max-w-xs">
            L'assurance auto qui digitalise tout le parcours, du devis à
            l'indemnisation. {siteMeta.address}.
          </p>

          <div className="socials mt-2 justify-start">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="icon"
                aria-label={label}
              >
                <Icon size={18} strokeWidth={1.8} />
              </a>
            ))}
          </div>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h3 className="text-paper font-semibold mb-4 text-sm uppercase tracking-wider">
              {column.title}
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link}>
                  <a href="#contact" className="hover:text-paper transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="footer-container border-t border-ink-500 pt-6 text-sm">
        <p>© {new Date().getFullYear()} SOLIDA — Projet de fin d'études.</p>
        <p className="text-paper-faint text-xs max-w-lg md:text-right">
          Site de démonstration. SOLIDA n'est pas une compagnie d'assurance
          agréée et aucun contrat souscrit ici n'a de valeur légale.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
