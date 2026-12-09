import { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase";

export default function EpiForm({ onSaved }) {
  const [form, setForm] = useState({
    nom_complet: "",
    cin: "",
    matricule_epi: "",
    arrondissement: "",
    prefecture: "",
    matricule_personnel: "",
  });
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let photoUrl = "";
      if (photo) {
        const storageRef = ref(storage, `epi_photos/${Date.now()}_${photo.name}`);
        await uploadBytes(storageRef, photo);
        photoUrl = await getDownloadURL(storageRef);
      }
      await addDoc(collection(db, "epi_inventory"), {
        ...form,
        photo_epi_url: photoUrl,
        created_at: new Date(),
      });
      setForm({
        nom_complet: "",
        cin: "",
        matricule_epi: "",
        arrondissement: "",
        prefecture: "",
        matricule_personnel: "",
      });
      setPhoto(null);
      e.target.reset();
      onSaved?.();
    } catch (err) {
      alert("Erreur : " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="epi-form" onSubmit={handleSubmit}>
      <h2>➕ Ajouter un EPI</h2>
      <div className="grid">
        <input name="nom_complet" placeholder="Nom complet" value={form.nom_complet} onChange={handleChange} required />
        <input name="cin" placeholder="CIN" value={form.cin} onChange={handleChange} required />
        <input name="matricule_epi" placeholder="Matricule EPI" value={form.matricule_epi} onChange={handleChange} required />
        <input name="arrondissement" placeholder="Arrondissement" value={form.arrondissement} onChange={handleChange} required />
        <input name="prefecture" placeholder="Préfecture" value={form.prefecture} onChange={handleChange} required />
        <input name="matricule_personnel" placeholder="Matricule personnel" value={form.matricule_personnel} onChange={handleChange} required />
        <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? "Enregistrement..." : "Enregistrer"}
      </button>
    </form>
  );
}
