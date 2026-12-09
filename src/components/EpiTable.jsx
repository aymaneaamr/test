import { useEffect, useState } from "react";
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";

export default function EpiTable({ refresh }) {
  const [items, setItems] = useState([]);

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

  return (
    <div className="epi-table">
      <h2>📋 Liste des EPI</h2>
      <table>
        <thead>
          <tr>
            <th>Nom complet</th>
            <th>CIN</th>
            <th>Matricule EPI</th>
            <th>Région</th>
            <th>Préfecture/Province</th>
            <th>Matricule personnel</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.nom_complet}</td>
              <td>{item.cin}</td>
              <td>{item.matricule_epi}</td>
              <td>{item.region}</td>
              <td>{item.prefecture_province}</td>
              <td>{item.matricule_personnel}</td>
              <td>
                <button onClick={() => handleDelete(item.id)} style={{ background: "#dc2626", padding: "5px 10px" }}>
                  🗑️
                </button>
              </td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr><td colSpan="7" style={{ textAlign: "center" }}>Aucun enregistrement</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
