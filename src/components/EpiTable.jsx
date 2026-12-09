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
            <th>Arrondissement</th>
            <th>Préfecture</th>
            <th>Matricule personnel</th>
            <th>Photo</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.nom_complet}</td>
              <td>{item.cin}</td>
              <td>{item.matricule_epi}</td>
              <td>{item.arrondissement}</td>
              <td>{item.prefecture}</td>
              <td>{item.matricule_personnel}</td>
              <td>
                {item.photo_epi_url
                  ? <img src={item.photo_epi_url} alt="EPI" width="60" />
                  : "—"}
              </td>
              <td>
                <button onClick={() => handleDelete(item.id)}>🗑️</button>
              </td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr><td colSpan="8" style={{ textAlign: "center" }}>Aucun enregistrement</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
