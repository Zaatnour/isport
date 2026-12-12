// Barre de navigation de l'accueil. ACCUEIL est toujours l'élément actif sur cette page ;
// les autres ne le deviennent que sur leur propre page.
const ITEMS = [
  { key: "home", label: "ACCUEIL", active: true },
  { key: "events", label: "ÉVÉNEMENT", active: false },
  { key: "organiser", label: "ORGANISER", active: false },
  { key: "profile", label: "PROFIL", active: false },
];

function HomeNav(props) {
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
          className={`main-nav__item${item.active ? " is-active" : ""}`}
          aria-current={item.active ? "page" : undefined}
          onClick={() => props.onSelect(item.key)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export default HomeNav;
