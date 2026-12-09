import { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function EpiForm({ onSaved }) {
  const [form, setForm] = useState({
    nom_complet: "",
    cin: "",
    matricule_epi: "",
    region: "",
    prefecture_province: "",
    matricule_personnel: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Enregistrer uniquement le texte dans Firestore
      await addDoc(collection(db, "epi_inventory"), {
        ...form,
        created_at: new Date(),
      });

      // Réinitialiser le formulaire
      setForm({
        nom_complet: "",
        cin: "",
        matricule_epi: "",
        region: "",
        prefecture_province: "",
        matricule_personnel: "",
      });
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
        <input name="cin" placeholder="CIN (ex: AB123456)" value={form.cin} onChange={handleChange} required />
        <input name="matricule_epi" placeholder="Matricule EPI" value={form.matricule_epi} onChange={handleChange} required />
        <input name="region" placeholder="Région (ex: Casablanca-Settat)" value={form.region} onChange={handleChange} required />
        <input name="prefecture_province" placeholder="Préfecture / Province" value={form.prefecture_province} onChange={handleChange} required />
        <input name="matricule_personnel" placeholder="Matricule personnel" value={form.matricule_personnel} onChange={handleChange} required />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? "Enregistrement..." : "Enregistrer"}
      </button>
    </form>
  );
}
