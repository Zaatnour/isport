import { useEffect, useRef, useState } from "react";

// Bouton qui ouvre un petit menu ; se ferme au clic extérieur ou avec Échap.
function Menu({ label, className, trigger, items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.key === "Escape" || (e.type === "pointerdown" && !ref.current.contains(e.target))) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div className="menu" ref={ref}>
      <button type="button" className={className} aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      {open && (
        <div className="menu__list">
          {items.map(([text, action]) => (
            <button key={text} type="button" className="menu__item" onClick={() => { setOpen(false); action(); }}>
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Menu;
