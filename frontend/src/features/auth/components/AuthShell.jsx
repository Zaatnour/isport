import ImagePlaceholder from "../../home/components/ImagePlaceholder";
import "../../home/home.css";

// Mise en page commune des écrans de connexion et d'inscription (wireframes se_connecter / cree_un_compt) :
// à gauche le message d'accueil et la vidéo de fond (placeholder), à droite le formulaire.
function AuthShell(props) {
  return (
    <div className="home-page">
      <main>
        <section aria-label="Bienvenue">
          <h1>BIENVENUE</h1>
          <ImagePlaceholder slot="video-background-1" />
        </section>

        <section aria-label={props.title}>
          <h2>{props.title}</h2>
          {props.children}
          <p>{props.switchText} <button type="button" onClick={props.onSwitch}>{props.switchLabel}</button></p>
          <p><button type="button" onClick={props.onHome}>Retour à l'accueil</button></p>
        </section>
      </main>
    </div>
  );
}

export default AuthShell;
