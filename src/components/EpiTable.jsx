import { useEffect, useState } from "react";
import { collection, onSnapshot, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import * as XLSX from "xlsx";

export default function EpiTable({ refresh }) {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  
  // État pour gérer la modification
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "epi_inventory"), (snap) => {
      setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [refresh]);

  const handleDelete = async (id) => {
    if (confirm("Supprimer cet enregistrement ?")) {
      await deleteDoc(doc(db, "epi_inventory", id));
    }
  };

  // Ouvrir la fenêtre de modification
  const handleEditClick = (item) => {
    setEditingItem(item.id);
    setEditForm(item);
  };

  // Sauvegarder les modifications
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const itemRef = doc(db, "epi_inventory", editingItem);
      // On retire l'ID de l'objet avant de sauvegarder
      const { id, ...dataToUpdate } = editForm; 
      await updateDoc(itemRef, dataToUpdate);
      setEditingItem(null); // Fermer la fenêtre
    } catch (err) {
      alert("Erreur lors de la modification : " + err.message);
    }
  };

  const exportToExcel = () => {
    const dataToExport = filteredItems.map(item => ({
      "Nom complet": item.nom_complet,
      "CIN": item.cin,
      "Matricule EPI": item.matricule_epi,
      "Région": item.region,
      "Préfecture/Province": item.prefecture_province,
      "Matricule personnel": item.matricule_personnel,
      "Fonction": item.fonction,
      "Statut": item.statut,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inventaire EPI");
    XLSX.writeFile(workbook, "Inventaire_EPI.xlsx");
  };

  const filteredItems = items.filter((item) => {
    const search = searchTerm.toLowerCase();
    return (
      (item.nom_complet && item.nom_complet.toLowerCase().includes(search)) ||
      (item.cin && item.cin.toLowerCase().includes(search)) ||
      (item.matricule_personnel && item.matricule_personnel.toLowerCase().includes(search)) ||
      (item.fonction && item.fonction.toLowerCase().includes(search))
    );
  });

  return (
    <div className="epi-table">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
        <h2>📋 Liste des EPI</h2>
        <button onClick={exportToExcel} style={{ background: "#16a34a", color: "white", padding: "10px 15px", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
          📥 Télécharger Excel
        </button>
      </div>

      <input
        type="text"
        placeholder="🔍 Rechercher par nom, CIN, matricule ou fonction..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "5px", border: "1px solid #ccc" }}
      />

      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Nom complet</th>
              <th>CIN</th>
              <th>Matricule EPI</th>
              <th>Région</th>
              <th>Préfecture/Province</th>
              <th>Matricule personnel</th>
              <th>Fonction</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map(item => (
              <tr key={item.id}>
                <td>{item.nom_complet}</td>
                <td>{item.cin}</td>
                <td>{item.matricule_epi}</td>
                <td>{item.region}</td>
                <td>{item.prefecture_province}</td>
                <td>{item.matricule_personnel}</td>
                <td>{item.fonction}</td>
                <td>
                  <span style={{ 
                    padding: "4px 8px", borderRadius: "4px", fontSize: "12px",
                    backgroundColor: item.statut === "ARMA" ? "#dbeafe" : "#fef3c7",
                    color: item.statut === "ARMA" ? "#1e40af" : "#92400e"
                  }}>
                    {item.statut || "Non défini"}
                  </span>
                </td>
                <td style={{ display: "flex", gap: "5px" }}>
                  {/* BOUTON MODIFIER */}
                  <button onClick={() => handleEditClick(item)} style={{ background: "#f59e0b", color: "white", padding: "5px 10px", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                    ✏️
                  </button>
                  {/* BOUTON SUPPRIMER */}
                  <button onClick={() => handleDelete(item.id)} style={{ background: "#dc2626", color: "white", padding: "5px 10px", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr><td colSpan="9" style={{ textAlign: "center", padding: "20px" }}>Aucun résultat trouvé</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* FENÊTRE DE MODIFICATION (MODALE) */}
      {editingItem && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000
        }}>
          <div style={{ background: "white", padding: "20px", borderRadius: "8px", width: "90%", maxWidth: "600px" }}>
            <h3 style={{ marginTop: 0 }}>Modifier l'EPI</h3>
            <form onSubmit={handleUpdate} className="grid">
              <input name="nom_complet" value={editForm.nom_complet || ""} onChange={(e) => setEditForm({...editForm, nom_complet: e.target.value})} required />
              <input name="cin" value={editForm.cin || ""} onChange={(e) => setEditForm({...editForm, cin: e.target.value})} required />
              <input name="matricule_epi" value={editForm.matricule_epi || ""} onChange={(e) => setEditForm({...editForm, matricule_epi: e.target.value})} required />
              <input name="region" value={editForm.region || ""} onChange={(e) => setEditForm({...editForm, region: e.target.value})} required />
              <input name="prefecture_province" value={editForm.prefecture_province || ""} onChange={(e) => setEditForm({...editForm, prefecture_province: e.target.value})} required />
              <input name="matricule_personnel" value={editForm.matricule_personnel || ""} onChange={(e) => setEditForm({...editForm, matricule_personnel: e.target.value})} required />
              <input name="fonction" value={editForm.fonction || ""} onChange={(e) => setEditForm({...editForm, fonction: e.target.value})} required />
              <select name="statut" value={editForm.statut || "ARMA"} onChange={(e) => setEditForm({...editForm, statut: e.target.value})} style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}>
                <option value="ARMA">ARMA</option>
                <option value="Intérimaire">Intérimaire</option>
              </select>
              
              <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "15px" }}>
                <button type="button" onClick={() => setEditingItem(null)} style={{ background: "#9ca3af", color: "white", padding: "10px 15px", border: "none", borderRadius: "6px", cursor: "pointer" }}>
                  Annuler
                </button>
                <button type="submit" style={{ background: "#2563eb", color: "white", padding: "10px 15px", border: "none", borderRadius: "6px", cursor: "pointer" }}>
                  Sauvegarder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
