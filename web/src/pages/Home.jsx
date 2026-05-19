import { useEffect, useState } from "react";
import api from "../services/api";
import Toast from "../components/Toast";
import { usePermissao } from "../hooks/usePermissao";

export default function Home() {
  const { pode } = usePermissao();
  const [criancas, setCriancas] = useState([]);
  const [pesquisa, setPesquisa] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const carregar = async () => {
    setLoading(true);
    try {
      const res = await api.get("/criancas");
      setCriancas(res.data);
    } catch {
      setToast({ message: "Erro ao carregar criancas", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const criancasFiltradas = criancas.filter((crianca) =>
    crianca.nome.toLowerCase().includes(pesquisa.trim().toLowerCase())
  );

  const chamar = async (id) => {
    try {
      await api.post("/chamada", { criancaId: id });
      setToast({ message: "Chamada enviada", type: "success" });
    } catch (err) {
      setToast({
        message: err.response?.data?.erro || "Erro ao enviar chamada",
        type: "error",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Chamadas</h1>
        <p className="text-gray-500 text-sm">
          Pesquise uma crianca e envie a chamada.
        </p>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <input
          placeholder="Pesquisar crianca"
          value={pesquisa}
          onChange={(e) => setPesquisa(e.target.value)}
          className="border p-2 rounded w-full"
        />
      </div>

      {loading ? (
        <div className="text-gray-500">Carregando criancas...</div>
      ) : (
        <div className="grid gap-3">
          {criancasFiltradas.map((crianca) => (
            <div
              key={crianca.id}
              className="bg-white p-4 rounded shadow flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
            >
              <p className="font-semibold">{crianca.nome}</p>

              {pode("chamadas.criar") && (
                <button
                  onClick={() => chamar(crianca.id)}
                  className="bg-blue-600 text-white px-4 py-2 rounded w-full md:w-auto"
                >
                  Chamar
                </button>
              )}
            </div>
          ))}

          {criancasFiltradas.length === 0 && (
            <div className="bg-white p-4 rounded shadow text-gray-500">
              Nenhuma crianca encontrada.
            </div>
          )}
        </div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
