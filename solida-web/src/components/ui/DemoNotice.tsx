/**
 * Bandeau signalant qu'un écran affiche des données d'illustration.
 *
 * Visible et non discret, volontairement : un back office qui montre de
 * faux contrats sans le dire est indéfendable en soutenance. Ici la
 * question « d'où viennent ces chiffres ? » a une réponse écrite à
 * l'écran.
 */
const DemoNotice = ({ service }: { service: string }) => (
  <p
    role="note"
    className="flex items-start gap-2.5 text-xs leading-relaxed rounded-xl border
      border-amber-400/35 bg-amber-400/10 text-amber-400 px-4 py-3 mb-6"
  >
    <span aria-hidden="true" className="mt-0.5 size-1.5 rounded-full bg-amber-400 flex-none" />
    <span>
      <strong className="font-semibold">Données de démonstration.</strong> Le
      microservice <code className="font-mono">{service}</code> n'est pas encore
      développé ; ces valeurs illustrent l'écran et ne proviennent d'aucune base.
    </span>
  </p>
);

export default DemoNotice;
