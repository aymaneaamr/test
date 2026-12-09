import { useEffect, useState } from "react";
import { collection, onSnapshot, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import ExcelJS from "exceljs";

export default function EpiTable({ refresh }) {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [filterFonction, setFilterFonction] = useState("");
  const [filterStatut, setFilterStatut] = useState("");
  const [filterRegion, setFilterRegion] = useState("");
  const [filterPrefecture, setFilterPrefecture] = useState("");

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

  const handleEditClick = (item) => {
    setEditingItem(item.id);
    setEditForm(item);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const itemRef = doc(db, "epi_inventory", editingItem);
      const { id, ...dataToUpdate } = editForm; 
      await updateDoc(itemRef, dataToUpdate);
      setEditingItem(null);
    } catch (err) {
      alert("Erreur lors de la modification : " + err.message);
    }
  };

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Inventaire EPI");

    worksheet.columns = [
      { header: "Nom complet", key: "nom_complet", width: 25 },
      { header: "CIN", key: "cin", width: 15 },
      { header: "Matricule EPI", key: "matricule_epi", width: 18 },
      { header: "Région", key: "region", width: 20 },
      { header: "Préfecture/Province", key: "prefecture_province", width: 25 },
      { header: "Matricule personnel", key: "matricule_personnel", width: 20 },
      { header: "Fonction", key: "fonction", width: 20 },
      { header: "Statut", key: "statut", width: 15 },
      { header: "Pointure", key: "pointure", width: 10 },
      { header: "Taille", key: "taille", width: 10 },
    ];

    filteredItems.forEach(item => {
      worksheet.addRow({
        nom_complet: item.nom_complet || "",
        cin: item.cin || "",
        matricule_epi: item.matricule_epi || "",
        region: item.region || "",
        prefecture_province: item.prefecture_province || "",
        matricule_personnel: item.matricule_personnel || "",
        fonction: item.fonction || "",
        statut: item.statut || "Non défini",
        pointure: item.pointure || "-",
        taille: item.taille || "-",
      });
    });

    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 12 };
    headerRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2563EB" } };
    headerRow.alignment = { vertical: "middle", horizontal: "center" };
    headerRow.height = 25;

    worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
      row.eachCell({ includeEmpty: true }, (cell) => {
        cell.border = {
          top: { style: "thin", color: { argb: "FFEEEEEE" } },
          left: { style: "thin", color: { argb: "FFEEEEEE" } },
          bottom: { style: "thin", color: { argb: "FFEEEEEE" } },
          right: { style: "thin", color: { argb: "FFEEEEEE" } },
        };
        if (rowNumber > 1) {
          cell.alignment = { vertical: "middle", horizontal: "left" };
          if (rowNumber % 2 === 0) {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
          }
        }
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "Inventaire_EPI_Pro.xlsx";
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  // Liste mise à jour
  const fonctionsList = ["Chef d'équipe", "Chef secteur", "Chargeur", "Chauffeur", "Balayeur", "Agent", "Soudeur", "Mécanicien", "Tôlier"];
  const statutsList = ["ARMA", "Intérimaire"];

  const filteredItems = items.filter((item) => {
    const search = searchTerm.toLowerCase();
    
    const matchSearch = 
      (item.nom_complet && item.nom_complet.toLowerCase().includes(search)) ||
      (item.cin && item.cin.toLowerCase().includes(search)) ||
      (item.matricule_personnel && item.matricule_personnel.toLowerCase().includes(search));
      
    const matchFonction = filterFonction ? item.fonction === filterFonction : true;
    const matchStatut = filterStatut ? item.statut === filterStatut : true;
    const matchRegion = filterRegion ? item.region === filterRegion : true;
    const matchPrefecture = filterPrefecture ? item.prefecture_province === filterPrefecture : true;

    return matchSearch && matchFonction && matchStatut && matchRegion && matchPrefecture;
  });

  const uniqueRegions = [...new Set(items.map(i => i.region).filter(Boolean))];
  const uniquePrefectures = [...new Set(items.map(i => i.prefecture_province).filter(Boolean))];

  const pointures = Array.from({ length: 11 }, (_, i) => 35 + i);
  const tailles = ["S", "M", "L", "XL", "XXL", "XXXL"];

  return (
    <div className="epi-table">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
        <h2>📋 Liste des EPI</h2>
        <button onClick={exportToExcel} style={{ background: "#16a34a", color: "white", padding: "10px 15px", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
          📥 Télécharger Excel Pro
        </button>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "15px", alignItems: "center" }}>
        <input
          type="text"
          placeholder="🔍 Rechercher par nom, CIN..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: "1 1 200px", padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
        />
        
        <select value={filterFonction} onChange={(e) => setFilterFonction(e.target.value)} style={{ flex: "1 1 150px", padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}>
          <option value="">Toutes les fonctions</option>
          {fonctionsList.map(f => <option key={f} value={f}>{f}</option>)}
        </select>

        <select value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)} style={{ flex: "1 1 120px", padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}>
          <option value="">Tous les statuts</option>
          {statutsList.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select value={filterRegion} onChange={(e) => setFilterRegion(e.target.value)} style={{ flex: "1 1 150px", padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}>
          <option value="">Toutes les régions</option>
          {uniqueRegions.map(r => <option key={r} value={r}>{r}</option>)}
        </select>

        <select value={filterPrefecture} onChange={(e) => setFilterPrefecture(e.target.value)} style={{ flex: "1 1 150px", padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}>
          <option value="">Toutes les préfectures</option>
          {uniquePrefectures.map(p => <option key={p} value={p}>{p}</option>)}
        </select>

        {/* BOUTON EFFACER - COULEUR ROUGE VIF */}
        {(searchTerm || filterFonction || filterRegion || filterPrefecture || filterStatut) && (
          <button 
            onClick={() => { setSearchTerm(""); setFilterFonction(""); setFilterStatut(""); setFilterRegion(""); setFilterPrefecture(""); }}
            style={{ 
              padding: "10px 15px", 
              borderRadius: "5px", 
              border: "none", 
              background: "#dc2626", // Rouge vif
              color: "white",        // Texte blanc
              cursor: "pointer", 
              fontWeight: "bold",
              fontSize: "14px"
            }}
          >
            ❌ Effacer
          </button>
        )}
      </div>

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
              <th>Pointure</th>
              <th>Taille</th>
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
                <td>{item.pointure || "-"}</td>
                <td>{item.taille || "-"}</td>
                <td style={{ display: "flex", gap: "5px" }}>
                  <button onClick={() => handleEditClick(item)} style={{ background: "#f59e0b", color: "white", padding: "5px 10px", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                    ✏️
                  </button>
                  <button onClick={() => handleDelete(item.id)} style={{ background: "#dc2626", color: "white", padding: "5px 10px", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr><td colSpan="11" style={{ textAlign: "center", padding: "20px" }}>Aucun résultat trouvé</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editingItem && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ background: "white", padding: "20px", borderRadius: "8px", width: "90%", maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
            <h3 style={{ marginTop: 0 }}>Modifier l'EPI</h3>
            <form onSubmit={handleUpdate} className="grid">
              <input name="nom_complet" value={editForm.nom_complet || ""} onChange={(e) => setEditForm({...editForm, nom_complet: e.target.value})} required />
              <input name="cin" value={editForm.cin || ""} onChange={(e) => setEditForm({...editForm, cin: e.target.value})} required />
              <input name="matricule_epi" value={editForm.matricule_epi || ""} onChange={(e) => setEditForm({...editForm, matricule_epi: e.target.value})} required />
              <input name="region" value={editForm.region || ""} onChange={(e) => setEditForm({...editForm, region: e.target.value})} required />
              <input name="prefecture_province" value={editForm.prefecture_province || ""} onChange={(e) => setEditForm({...editForm, prefecture_province: e.target.value})} required />
              <input name="matricule_personnel" value={editForm.matricule_personnel || ""} onChange={(e) => setEditForm({...editForm, matricule_personnel: e.target.value})} required />
              
              <select name="fonction" value={editForm.fonction || ""} onChange={(e) => setEditForm({...editForm, fonction: e.target.value})} style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }} required>
                <option value="">Sélectionner une fonction</option>
                {fonctionsList.map(f => <option key={f} value={f}>{f}</option>)}
              </select>

              <select name="statut" value={editForm.statut || "ARMA"} onChange={(e) => setEditForm({...editForm, statut: e.target.value})} style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}>
                <option value="ARMA">ARMA</option>
                <option value="Intérimaire">Intérimaire</option>
              </select>

              <select name="pointure" value={editForm.pointure || ""} onChange={(e) => setEditForm({...editForm, pointure: e.target.value})} style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }} required>
                <option value="">Pointure</option>
                {pointures.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <select name="taille" value={editForm.taille || ""} onChange={(e) => setEditForm({...editForm, taille: e.target.value})} style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }} required>
                <option value="">Taille</option>
                {tailles.map(t => <option key={t} value={t}>{t}</option>)}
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
