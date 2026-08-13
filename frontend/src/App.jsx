import { useState } from "react";
import Analyzer from "./pages/Analyzer";
import History from "./pages/History";
import "./App.css";

function App() {
  const [page, setPage] = useState("analyzer");

  return (
    <div className="app">

      {/* =========================================
          NAVIGATION
      ========================================= */}

      <nav>
        <button
          onClick={() => setPage("analyzer")}
          type="button"
        >
          Code Analyzer
        </button>

        <button
          onClick={() => setPage("history")}
          type="button"
        >
          Analysis History
        </button>
      </nav>

      <hr />

      {/* =========================================
          PAGE CONTENT
      ========================================= */}

      {page === "analyzer" && <Analyzer />}

      {page === "history" && <History />}

    </div>
  );
}

export default App;