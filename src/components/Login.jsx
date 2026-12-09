import { useState } from "react";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    // Vérification des identifiants
    if (username.toLowerCase() === "arma" && password === "1234") {
      // On sauvegarde la session dans le navigateur
      localStorage.setItem("epi_auth", "true");
      onLogin(); // On prévient l'application que la connexion est réussie
    } else {
      setError("Identifiant ou mot de passe incorrect.");
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "#f4f6f9" }}>
      <div style={{ background: "white", padding: "40px", borderRadius: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px" }}>
        <h2 style={{ textAlign: "center", marginBottom: "20px", color: "#2563eb" }}>🔒 Connexion</h2>
        
        {error && <div style={{ background: "#fee2e2", color: "#dc2626", padding: "10px", borderRadius: "5px", marginBottom: "15px", textAlign: "center", fontSize: "14px" }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <input
            type="text"
            placeholder="Identifiant (ex: arma)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "16px" }}
            required
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "16px" }}
            required
          />
          <button type="submit" style={{ padding: "12px", background: "#2563eb", color: "white", border: "none", borderRadius: "6px", fontSize: "16px", fontWeight: "bold", cursor: "pointer", marginTop: "10px" }}>
            Se connecter
          </button>
        </form>
      </div>
    </div>
  );
}
