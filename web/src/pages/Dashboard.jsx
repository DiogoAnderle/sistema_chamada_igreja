import { useEffect, useState } from "react";
import api from "../services/api";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";

export default function Dashboard() {
  const [criancas, setCriancas] = useState([]);
  const [nome, setNome] = useState("");
  const [sala, setSala] = useState("");

  const [toast, setToast] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const carregar = async () => {
    const res = await api.get("/criancas");
    setCriancas(res.data);
  };

  useEffect(() => {
    carregar();
  }, []);

  const criar = async () => {
    if (!nome) return;

    await api.post("/criancas", { nome });
    setNome("");
    carregar();
  };

  const abrirConfirmacao = (id) => {
    setSelectedId(id);
    setConfirmOpen(true);
  };

  const confirmarExclusao = async () => {
    try {
      await api.delete(`/criancas/${selectedId}`);

      setToast({ message: "Criança excluída", type: "success" });
      carregar();
    } catch {
      setToast({ message: "Erro ao excluir", type: "error" });
    }

    setConfirmOpen(false);
  };

  const chamar = async (id) => {
    await api.post("/chamada", { criancaId: id });
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-500 text-sm">
          Gerencie as chamadas das crianças
        </p>
      </div>

      {/* FORM RESPONSIVO */}
      <div className="bg-white p-4 rounded shadow">
        <div className="flex flex-col md:flex-row gap-3">
          <input
            placeholder="Nome da criança"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="border p-2 rounded w-full"
          />

          <button
            onClick={criar}
            className="bg-green-600 text-white px-4 py-2 rounded w-full md:w-auto"
          >
            Adicionar
          </button>
        </div>
      </div>

      {/* LISTA RESPONSIVA */}
      <div className="grid gap-3">
        {criancas.map((c) => (
          <div
            key={c.id}
            className="bg-white p-4 rounded shadow flex flex-col md:flex-row md:items-center md:justify-between"
          >
            <div className="mb-3 md:mb-0">
              <p className="font-semibold">{c.nome}</p>
              <p className="text-sm text-gray-500">{c.sala}</p>
            </div>

            <div className="flex flex-row md:flex-row gap-2">
              <button
                onClick={() => chamar(c.id)}
                className="bg-blue-600 text-white px-3 py-2 rounded w-[50%] md:w-auto"
              >
                Chamar
              </button>

              <button
                onClick={() => abrirConfirmacao(c.id)}
                className="bg-red-600 text-white px-3 py-2 rounded w-[50%] md:w-auto"
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmarExclusao}
        text="Tem certeza que deseja excluir este professor?"
      />
    </div>
  );
}
