import { useEffect, useState } from "react";
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import * as XLSX from "xlsx";

export default function EpiTable({ refresh }) {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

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

  const exportToExcel = () => {
    const dataToExport = filteredItems.map(item => ({
      "Nom complet": item.nom_complet,
      "CIN": item.cin,
      "Matricule EPI": item.matricule_epi,
      "Région": item.region,
      "Préfecture/Province": item.prefecture_province,
      "Matricule personnel": item.matricule_personnel,
      "Fonction": item.fonction, // <-- Ajouté dans Excel
      "Statut": item.statut,     // <-- Ajouté dans Excel
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inventaire EPI");
    XLSX.writeFile(workbook, "Inventaire_EPI.xlsx");
  };

  // Le filtrage prend aussi en compte la fonction si vous cherchez par mot clé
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

      <div style={{ overflowX: "auto" }}> {/* Permet de scroller si le tableau est trop large */}
        <table>
          <thead>
            <tr>
              <th>Nom complet</th>
              <th>CIN</th>
              <th>Matricule EPI</th>
              <th>Région</th>
              <th>Préfecture/Province</th>
              <th>Matricule personnel</th>
              <th>Fonction</th> {/* NOUVELLE COLONNE */}
              <th>Statut</th>   {/* NOUVELLE COLONNE */}
              <th>Action</th>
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
                  {/* On met en évidence le statut avec une petite couleur */}
                  <span style={{ 
                    padding: "4px 8px", 
                    borderRadius: "4px", 
                    fontSize: "12px",
                    backgroundColor: item.statut === "ARMA" ? "#dbeafe" : "#fef3c7",
                    color: item.statut === "ARMA" ? "#1e40af" : "#92400e"
                  }}>
                    {item.statut || "Non défini"}
                  </span>
                </td>
                <td>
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
    </div>
  );
}
