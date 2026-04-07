import { useEffect, useState } from "react";
import api from "./services/api";
import Login from "./Login";

export default function App() {
  const [criancas, setCriancas] = useState([]);
  const [nome, setNome] = useState("");
  const [sala, setSala] = useState("");
  const [logado, setLogado] = useState(!!localStorage.getItem("token"));

  useEffect(() => {
    if (logado) carregar();
  }, [logado]);

  const carregar = async () => {
    const res = await api.get("/criancas");
    setCriancas(res.data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setLogado(false);
  };

  const criar = async () => {
    if (!nome) return;

    await api.post("/criancas", { nome, sala });
    setNome("");
    setSala("");
    carregar();
  };

  const deletar = async (id) => {
    await api.delete(`/criancas/${id}`);
    carregar();
  };

  const chamar = async (id) => {
    await api.post("/chamada", {
      criancaId: id,
    });
  };

  if (!logado) {
    return <Login onLogin={() => setLogado(true)} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Painel de Chamadas</h1>

        <button
          onClick={logout}
          className="bg-gray-800 text-white px-4 py-2 rounded"
        >
          Sair
        </button>
      </div>

      {/* ➕ Cadastro */}
      <div className="bg-white p-4 rounded shadow mb-6 flex gap-2">
        <input
          placeholder="Nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="border p-2 rounded w-full"
        />

        <input
          placeholder="Sala"
          value={sala}
          onChange={(e) => setSala(e.target.value)}
          className="border p-2 rounded w-40"
        />

        <button
          onClick={criar}
          className="bg-green-600 text-white px-4 rounded"
        >
          Adicionar
        </button>
      </div>

      {/* 📋 Lista */}
      <div className="grid gap-3">
        {criancas.map((c) => (
          <div
            key={c.id}
            className="bg-white p-4 rounded shadow flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">{c.nome}</p>
              <p className="text-sm text-gray-500">{c.sala}</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => chamar(c.id)}
                className="bg-blue-600 text-white px-3 py-1 rounded"
              >
                Chamar
              </button>

              <button
                onClick={() => deletar(c.id)}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
