import { useState } from "react";
import { login } from "../api/authApi";
import AuthShell from "../components/AuthShell";

const EMAIL_ERROR = "E-mail incorrect ou compte inexistant.";
const PASSWORD_ERROR = "Mot de passe incorrect. Veuillez réessayer.";

function Login(props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  // Quand l'utilisateur modifie un champ, son message d'erreur disparaît
  function handleEmailChange(e) {
    setEmail(e.target.value);
    setErrors({ ...errors, email: "" });
  }

  function handlePasswordChange(e) {
    setPassword(e.target.value);
    setErrors({ ...errors, password: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});

    try {
      const { ok, data } = await login(email, password);

      if (ok) {
        // Connexion réussie : on garde le token JWT renvoyé par le backend
        localStorage.setItem("token", data.token);
        if (props.onSuccess) props.onSuccess(data);
        return;
      }

      // Le backend indique quel(s) champ(s) est/sont incorrect(s)
      const newErrors = {};
      if (data.emailError) newErrors.email = EMAIL_ERROR;
      if (data.passwordError) newErrors.password = PASSWORD_ERROR;

      // Réponse d'erreur inattendue (ni email ni mot de passe)
      if (!newErrors.email && !newErrors.password) {
        newErrors.server = "Échec de la connexion. Veuillez réessayer.";
      }
      setErrors(newErrors);
    } catch {
      setErrors({ server: "Le serveur ne répond pas." });
    }
  }

  return (
    <AuthShell
      title="SE CONNECTER"
      switchText="Pas encore de compte ?"
      switchLabel="Créer un compte"
      onSwitch={() => props.onNavigate("register")}
      onHome={() => props.onNavigate("home")}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="email">E-mail</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={handleEmailChange}
          />
          {errors.email && <p>{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="password">Mot de passe</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={handlePasswordChange}
          />
          {errors.password && <p>{errors.password}</p>}
        </div>

        {errors.server && <p>{errors.server}</p>}

        <button type="submit" className="btn btn--primary">SE CONNECTER</button>
      </form>
    </AuthShell>
  );
}

export default Login;
