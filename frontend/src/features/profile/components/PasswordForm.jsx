import { useState } from "react";
import { changePassword } from "../api/profileApi";

// Modification du mot de passe : mot de passe actuel, nouveau mot de passe (8 caractères minimum) et confirmation.
function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess(false);

    const err = {};
    if (!current) err.current = "Veuillez introduire votre mot de passe actuel";
    if (!next) err.next = "Veuillez introduire le nouveau mot de passe";
    else if (!/^(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,100}$/.test(next))
      err.next = "8 caractères minimum, avec une majuscule, un chiffre et un caractère spécial";
    if (confirmation !== next) err.confirmation = "Les mots de passe ne correspondent pas";
    setErrors(err);
    if (Object.keys(err).length > 0) return;

    setSaving(true);
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirmation("");
      setSuccess(true);
    } catch (error) {
      if (error.status === 403) {
        setErrors({ current: "Le mot de passe actuel est incorrect." });
      } else if (error.data?.code === "SAME_PASSWORD") {
        setErrors({ next: "Le nouveau mot de passe doit être différent de l'actuel." });
      } else if (error && error.status === 401) {
        setErrors({ serveur: "Votre session a expiré. Veuillez vous reconnecter." });
      } else {
        setErrors({ serveur: "Modification impossible. Veuillez réessayer." });
      }
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="current-password">Mot de passe actuel</label>
        <input id="current-password" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        {errors.current && <p>{errors.current}</p>}
      </div>

      <div>
        <label htmlFor="new-password">Nouveau mot de passe</label>
        <input id="new-password" type="password" value={next} onChange={(e) => setNext(e.target.value)} />
        {errors.next && <p>{errors.next}</p>}
      </div>

      <div>
        <label htmlFor="confirm-password">Confirmation du nouveau mot de passe</label>
        <input id="confirm-password" type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
        {errors.confirmation && <p>{errors.confirmation}</p>}
      </div>

      {errors.serveur && <p>{errors.serveur}</p>}
      {success && <p role="status">Mot de passe modifié avec succès.</p>}

      <button type="submit" className="btn btn--primary btn--small" disabled={saving}>
        Modifier le mot de passe
      </button>
    </form>
  );
}

export default PasswordForm;
