interface ButtonProps {
  text: string;
  className?: string;
  /** Ancre à faire défiler jusqu'en vue. Ignoré si `onClick` est fourni. */
  scrollTo?: string;
  onClick?: () => void;
}

/**
 * Bouton d'appel à l'action : le cercle terracotta se rétracte vers la
 * droite au survol et découvre la flèche. Toute l'animation est portée
 * par les classes `.cta-button` dans index.css.
 */
const Button = ({ text, className = "", scrollTo, onClick }: ButtonProps) => {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();

    if (onClick) {
      onClick();
      return;
    }

    if (!scrollTo) return;
    const target = document.getElementById(scrollTo);
    if (!target) return;

    const offset = window.innerHeight * 0.15;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <a href={scrollTo ? `#${scrollTo}` : undefined} onClick={handleClick} className={`${className} cta-wrapper`}>
      <div className="cta-button group">
        <div className="bg-circle" />
        <p className="text">{text}</p>
        <div className="arrow-wrapper">
          <img src="/icons/arrow-down.svg" alt="" aria-hidden="true" />
        </div>
      </div>
    </a>
  );
};

export default Button;
