import { useRef, useState } from "react";
import { uploadPhoto, photoProblem, PHOTO_TYPES } from "../api/profileApi";
import { fileUrl, getErrorMessage } from "../../../shared/api/apiClient";
import Menu from "./Menu";
import Modal from "./Modal";

const DEFAULT_PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="#0251B0">' +
      '<circle cx="50" cy="38" r="20"/><path d="M10 100c0-26 18-40 40-40s40 14 40 40z"/></svg>'
  );

function ProfilePhoto({ photoUrl, username, onChanged }) {
  const input = useRef(null);
  const [preview, setPreview] = useState(false);
  const [status, setStatus] = useState({ busy: false, error: "", done: "" });
  const src = photoUrl ? fileUrl(photoUrl) : DEFAULT_PHOTO;

  async function handleFile(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const problem = photoProblem(file);
    if (problem) return setStatus({ busy: false, error: problem, done: "" });
    setStatus({ busy: true, error: "", done: "" });
    try {
      await uploadPhoto(file);
      onChanged();
      setStatus({ busy: false, error: "", done: "Photo mise à jour." });
    } catch (err) {
      const tooBig = err.status === 413;
      setStatus({ busy: false, error: tooBig ? "L'image ne doit pas dépasser 5 Mo." : getErrorMessage(err), done: "" });
    }
  }

  return (
    <div className="avatar">
      <Menu
        label="Options de la photo de profil"
        className="avatar__btn"
        trigger={<img src={src} alt={`Photo de profil de ${username}`} />}
        items={[
          ["Changer la photo de profil", () => input.current.click()],
          ["Voir la photo de profil", () => setPreview(true)],
        ]}
      />
      <input ref={input} type="file" accept={PHOTO_TYPES} onChange={handleFile} hidden />
      {status.busy && <p role="status">Envoi en cours...</p>}
      {status.error && <p role="alert">{status.error}</p>}
      {status.done && <p role="status">{status.done}</p>}
      {preview && (
        <Modal title="Photo de profil" onClose={() => setPreview(false)}>
          <img className="modal__photo" src={src} alt={`Photo de profil de ${username}`} />
        </Modal>
      )}
    </div>
  );
}

export default ProfilePhoto;
