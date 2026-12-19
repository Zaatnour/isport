import ImagePlaceholder from "./ImagePlaceholder";
import bannerImage from "../assets/header-banner.png";

// Bandeau du haut : image de fond (placeholder) + boutons d'authentification, visiteurs uniquement.
function HomeHeader(props) {
  return (
    <header className="site-header">
      <ImagePlaceholder slot="background-image-1" src={bannerImage} className="site-header__bg" />

      {props.isVisitor && (
        <div className="site-header__actions">
          <button type="button" className="btn btn--ghost btn--pill" onClick={props.onLogin}>
            SE CONNECTER
          </button>
          <button type="button" className="btn btn--secondary btn--pill" onClick={props.onRegister}>
            CRÉER UN COMPTE
          </button>
        </div>
      )}
    </header>
  );
}

export default HomeHeader;
