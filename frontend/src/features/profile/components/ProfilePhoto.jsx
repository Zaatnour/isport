import { useState } from "react";
import { uploadPhoto } from "../api/profileApi";
import { fileUrl, getErrorMessage } from "../../../shared/api/apiClient";

// Image par défaut (silhouette) utilisée quand l'utilisateur n'a pas de photo
const DEFAULT_PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<circle cx="50" cy="38" r="20"/>' +
      '<path d="M10 100c0-26 18-40 40-40s40 14 40 40z"/></svg>'
  );

function ProfilePhoto(props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Le fichier choisi n'est pas une image.");
      return;
    }

    setError("");
    setUploading(true);
    try {
      await uploadPhoto(file);
      props.onChanged(); // recharge le profil pour afficher la nouvelle photo
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <img
        src={props.photoUrl ? fileUrl(props.photoUrl) : DEFAULT_PHOTO}
        alt={`Photo de profil de ${props.username}`}
        width="120"
        height="120"
      />
      <p>{props.username}</p>

      <label htmlFor="photo">Modifier la photo</label>
      <input
        type="file"
        id="photo"
        accept="image/*"
        onChange={handleFileChange}
        disabled={uploading}
      />

      {uploading && <p>Envoi en cours...</p>}
      {error && <p>{error}</p>}
    </div>
  );
}

export default ProfilePhoto;
