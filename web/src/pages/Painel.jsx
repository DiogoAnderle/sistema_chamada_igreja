import { useEffect, useState } from "react";
import api from "../services/api";

export default function Painel() {
  const [criancas, setCriancas] = useState([]);

  const carregar = async () => {
    const res = await api.get("/criancas");
    setCriancas(res.data);
  };

  const chamar = async (id) => {
    await api.post("/chamada", { criancaId: id });
  };

  useEffect(() => {
    carregar();
  }, []);

 return (
  <div>
    
    <h1 className="text-2xl font-bold mb-6">
      Painel de Chamadas
    </h1>
  
    <div className="grid gap-3">
      {criancas.map((c) => (
        <div
          key={c.id}
          className="bg-white p-4 rounded-xl shadow flex justify-between items-center"
        >
          <div>
            <p className="font-semibold">{c.nome}</p>
            <p className="text-sm text-gray-500">{c.sala}</p>
          </div>

          <button
            onClick={() => chamar(c.id)}
            className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
          >
            Chamar
          </button>
        </div>
      ))}
    </div>
  </div>
);
}