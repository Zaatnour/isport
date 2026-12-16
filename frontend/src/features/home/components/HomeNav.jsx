// Barre de navigation. Sur l'accueil, ACCUEIL est l'élément actif (comportement par défaut) ;
// les autres pages passent `active` (clé de l'élément actif, ou "" pour aucun).
const ITEMS = [
  { key: "home", label: "ACCUEIL" },
  { key: "events", label: "ÉVÉNEMENT" },
  { key: "organiser", label: "ORGANISER" },
  { key: "profile", label: "PROFIL" },
];

function HomeNav(props) {
  const active = props.active === undefined ? "home" : props.active;

  return (
    <nav className="main-nav" aria-label="Navigation principale">
      <span className="main-nav__lead" aria-hidden="true" />
      <button type="button" className="main-nav__logo" onClick={() => props.onSelect("home")}>
        ISPORT
      </button>
      <span className="main-nav__logo-slot">logo web</span>

      {ITEMS.map((item) => (
        <button
          key={item.key}
          type="button"
          className={`main-nav__item${item.key === active ? " is-active" : ""}`}
          aria-current={item.key === active ? "page" : undefined}
          onClick={() => props.onSelect(item.key)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export default HomeNav;
