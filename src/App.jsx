import { useState, useEffect } from "react";
import EpiForm from "./components/EpiForm";
import EpiTable from "./components/EpiTable";
import Login from "./components/Login";
import "./styles.css";

export default function App() {
  const [refresh, setRefresh] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Vérifier si l'utilisateur était déjà connecté (au cas où il rafraîchit la page)
  useEffect(() => {
    const authStatus = localStorage.getItem("epi_auth");
    if (authStatus === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  // Fonction de déconnexion
  const handleLogout = () => {
    localStorage.removeItem("epi_auth");
    setIsAuthenticated(false);
  };

  // Si pas connecté, on affiche seulement la page de Login
  if (!isAuthenticated) {
    // On passe la fonction qui permet de changer l'état à true
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  // Si connecté, on affiche l'application normale
  return (
    <div className="container">
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h1>🧰 Inventaire des EPI</h1>
          <p>Gestion des équipements de protection individuelle</p>
        </div>
        <button onClick={handleLogout} style={{ background: "#dc2626", color: "white", padding: "8px 15px", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
          Déconnexion
        </button>
      </header>

      <EpiForm onSaved={() => setRefresh(r => r + 1)} />
      <EpiTable refresh={refresh} />
    </div>
  );
}
