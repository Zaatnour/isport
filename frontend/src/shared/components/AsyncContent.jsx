import { getErrorMessage } from "../api/apiClient";

// Affiche "Chargement", l'erreur (avec bouton Réessayer) ou le contenu
function AsyncContent(props) {
  if (props.loading) {
    return <p>Chargement...</p>;
  }

  if (props.error) {
    return (
      <div>
        <p>{getErrorMessage(props.error)}</p>
        <button type="button" onClick={props.onRetry}>
          Réessayer
        </button>
      </div>
    );
  }

  return props.children;
}

export default AsyncContent;
