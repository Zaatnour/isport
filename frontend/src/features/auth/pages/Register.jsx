import Signup from "../components/signup/Signup";
import AuthShell from "../components/AuthShell";

// Page d'inscription : le formulaire (Signup) dans la mise en page d'accueil des écrans d'authentification.
function Register(props) {
  return (
    <AuthShell
      title="S'INSCRIRE"
      switchText="Déjà un compte ?"
      switchLabel="Se connecter"
      onSwitch={() => props.onNavigate("login")}
      onHome={() => props.onNavigate("home")}
    >
      <Signup onSuccess={() => props.onNavigate("login")} />
    </AuthShell>
  );
}

export default Register;
