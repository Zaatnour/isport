import { useState } from "react";
import { updateProfile, uploadPhoto, photoProblem, PHOTO_TYPES } from "../api/profileApi";
import { getErrorMessage } from "../../../shared/api/apiClient";

function EditProfileForm({ profile, onSaved }) {
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio || "");
  const [file, setFile] = useState(null);
  const [state, setState] = useState({ busy: false, error: "", done: "" });
  const fail = (error) => setState({ busy: false, error, done: "" });

  async function handleSubmit(e) {
    e.preventDefault();
    if (username.trim().length < 3) return fail("Le nom d'utilisateur doit contenir au moins 3 caractères.");
    const problem = file ? photoProblem(file) : "";
    if (problem) return fail(problem);
    setState({ busy: true, error: "", done: "" });
    try {
      await updateProfile(username.trim(), bio);
      if (file) await uploadPhoto(file);
      setState({ busy: false, error: "", done: "Profil enregistré." });
    } catch (err) {
      if (err.data?.code === "USERNAME_TAKEN") fail("Ce nom d'utilisateur est déjà pris.");
      else if (err.status === 413) fail("L'image ne doit pas dépasser 5 Mo.");
      else fail(getErrorMessage(err));
    }
    onSaved(); // relit le profil, même après un enregistrement partiel
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="edit-photo">Photo de profil</label>
        <input id="edit-photo" type="file" accept={PHOTO_TYPES} onChange={(e) => setFile(e.target.files[0] || null)} />
      </div>
      <div>
        <label htmlFor="edit-username">Nom d'utilisateur</label>
        <input id="edit-username" value={username} maxLength={50} onChange={(e) => setUsername(e.target.value)} />
      </div>
      <div>
        <label htmlFor="edit-bio">Biographie ({bio.length}/500)</label>
        <textarea id="edit-bio" rows={4} value={bio} maxLength={500} onChange={(e) => setBio(e.target.value)} />
      </div>
      {state.error && <p role="alert">{state.error}</p>}
      {state.done && <p role="status">{state.done}</p>}
      <button type="submit" className="btn btn--primary" disabled={state.busy}>
        {state.busy ? "Enregistrement..." : "Enregistrer"}
      </button>
    </form>
  );
}

export default EditProfileForm;
