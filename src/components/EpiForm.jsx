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
    fonction: "",
    statut: "ARMA",
    pointure: "", // <-- Nouveau
    taille: "",   // <-- Nouveau
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addDoc(collection(db, "epi_inventory"), {
        ...form,
        created_at: new Date(),
      });

      setForm({
        nom_complet: "",
        cin: "",
        matricule_epi: "",
        region: "",
        prefecture_province: "",
        matricule_personnel: "",
        fonction: "",
        statut: "ARMA",
        pointure: "",
        taille: "",
      });
      onSaved?.();
    } catch (err) {
      alert("Erreur : " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Générer les pointures de 35 à 45
  const pointures = Array.from({ length: 11 }, (_, i) => 35 + i);
  const tailles = ["S", "M", "L", "XL", "XXL", "XXXL"];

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
        <input name="fonction" placeholder="Fonction (ex: Chef d'équipe)" value={form.fonction} onChange={handleChange} required />
        
        <select name="statut" value={form.statut} onChange={handleChange} style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "6px", fontSize: "14px" }}>
          <option value="ARMA">ARMA</option>
          <option value="Intérimaire">Intérimaire</option>
        </select>

        {/* NOUVEAUX CHAMPS */}
        <select name="pointure" value={form.pointure} onChange={handleChange} style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "6px", fontSize: "14px" }} required>
          <option value="">Pointure (35-45)</option>
          {pointures.map(p => <option key={p} value={p}>{p}</option>)}
        </select>

        <select name="taille" value={form.taille} onChange={handleChange} style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "6px", fontSize: "14px" }} required>
          <option value="">Taille (S-XXXL)</option>
          {tailles.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <button type="submit" disabled={loading} style={{ marginTop: "10px" }}>
        {loading ? "Enregistrement..." : "Enregistrer"}
      </button>
    </form>
  );
}
