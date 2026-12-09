import { useState } from "react";
import EpiForm from "./components/EpiForm";
import EpiTable from "./components/EpiTable";

export default function App() {
  const [refresh, setRefresh] = useState(0);

  return (
    <div className="container">
      <header>
        <h1>🧰 Inventaire des EPI</h1>
        <p>Gestion des équipements de protection individuelle</p>
      </header>

      <EpiForm onSaved={() => setRefresh(r => r + 1)} />
      <EpiTable refresh={refresh} />
    </div>
  );
}
