import { useState } from "react";
import { register } from "../../api/authApi";

function Signup(props) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    let newErreur = {};

    if (!username.trim()) {
      newErreur.username = "Veuillez introduire votre identifiant";
    } else if (username.length < 3) {
      newErreur.username = "L'identifiant doit contenir au moins 3 caractères";
    }

    if (!email.trim()) {
      newErreur.email = "Veuillez introduire votre email";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErreur.email = "Adresse email invalide";
    }

    if (!password.trim()) {
      newErreur.password = "Veuillez introduire votre mot de passe";
    } else if (password.length < 8) {
      newErreur.password = "Le mot de passe doit contenir au moins 8 caractères";
    } else if (!/[A-Z]/.test(password)) {
      newErreur.password = "Le mot de passe doit contenir une majuscule";
    } else if (!/[0-9]/.test(password)) {
      newErreur.password = "Le mot de passe doit contenir un chiffre";
    } else if (!/[^a-zA-Z0-9]/.test(password)) {
      newErreur.password = "Le mot de passe doit contenir un caractère spécial";
    }

    if (confirmation !== password) {
      newErreur.confirmation = "Les mots de passe ne correspondent pas";
    }

    setError(newErreur);

    if (Object.keys(newErreur).length === 0) {
      try {
        const reponse = await register(username, email, password);

        if (reponse.ok) {
          alert("Compte créé avec succès !");
          props.onSuccess();
        } else {
          setError({ serveur: "Inscription impossible (identifiant ou email déjà utilisé ?)" });
        }
      } catch {
        setError({ serveur: "Le serveur ne répond pas" });
      }
    }
  }

  return (
    <div>
      <h2>Créer un compte</h2>
      <p>Inscrivez-vous pour accéder aux événements</p>

      <form onSubmit={handleSubmit} noValidate>

        <div>
          <label htmlFor="username">Identifiant</label>
          <input
            type="text"
            id="username"
            placeholder="Votre identifiant"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          {error.username && <p>{error.username}</p>}
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            placeholder="Votre adresse email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error.email && <p>{error.email}</p>}
        </div>

        <div>
          <label htmlFor="password">Mot de passe</label>
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            placeholder="Votre mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error.password && <p>{error.password}</p>}
        </div>

        <div>
          <label htmlFor="confirmation">Confirmation du mot de passe</label>
          <input
            type={showPassword ? "text" : "password"}
            id="confirmation"
            placeholder="Confirmez votre mot de passe"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
          />
          {error.confirmation && <p>{error.confirmation}</p>}
        </div>

        <button
          type="button"
         
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        </button>

        {error.serveur && <p>{error.serveur}</p>}

        <button type="submit">
          S'inscrire
        </button>

      </form>
    </div>
  );
}

export default Signup;