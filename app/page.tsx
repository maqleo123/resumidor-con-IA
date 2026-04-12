"use client";
import { useState } from "react";

export default function Home() {
  const [texto, setTexto] = useState("");
  const [resumen, setResumen] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tipo, setTipo] = useState("corto");

  const resumirTexto = async () => {
    setLoading(true);
    setError("");
    setResumen("");

    if (!texto.trim()) {
      setError("Escribe algo primero");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/resumir", {
        method: "POST",
        body: JSON.stringify({ texto, tipo }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.resumen || "Error al generar resumen");
      } else {
        setResumen(data.resumen);
      }

    } catch {
      setError("Error de conexión");
    }

    setLoading(false);
  };

  return (
    <div className="container glass">
      <h1 className="title">Summarify AI</h1>

      <select onChange={(e) => setTipo(e.target.value)} className="select">
        <option value="corto">Resumen corto</option>
        <option value="largo">Resumen detallado</option>
        <option value="puntos">Puntos clave</option>
      </select>

      <textarea
        placeholder="Pega texto o link de YouTube..."
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />

      <button onClick={resumirTexto} disabled={loading}>
        {loading ? "Generando..." : "Resumir"}
      </button>

      {error && <p className="error">{error}</p>}
      {loading && <p className="loading">⏳ Generando resumen...</p>}

      {resumen && (
        <div className="result">
          <h2>Resumen</h2>
          <p>{resumen}</p>

          <button
            className="copy"
            onClick={() => navigator.clipboard.writeText(resumen)}
          >
            Copiar
          </button>
        </div>
      )}
    </div>
  );
}