import { useEffect, useState } from "react";
import api from "../services/api";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";
import { usePermissao } from "../hooks/usePermissao";

export default function Criancas() {
  const { pode } = usePermissao();
  const [criancas, setCriancas] = useState([]);
  const [nome, setNome] = useState("");
  const [editando, setEditando] = useState(null);
  const [modal, setModal] = useState(false);
  const [erroNome, setErroNome] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedCrianca, setSelectedCrianca] = useState(null);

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

  const validarNome = (idAtual = null) => {
    const nomeTratado = nome.trim();

    if (!nomeTratado) {
      setErroNome("Nome obrigatorio");
      return false;
    }

    const nomeJaExiste = criancas.some(
      (crianca) =>
        crianca.id !== idAtual &&
        crianca.nome.trim().toLowerCase() === nomeTratado.toLowerCase()
    );

    if (nomeJaExiste) {
      setErroNome("Já existe uma criança com esse nome!");
      return false;
    }

    setErroNome("");
    return true;
  };

  const alterarNome = (valor) => {
    setNome(valor);
    if (erroNome) setErroNome("");
  };

  const novo = () => {
    setEditando(null);
    setNome("");
    setErroNome("");
    setModal(true);
  };

  const editar = (crianca) => {
    setEditando(crianca);
    setNome(crianca.nome);
    setErroNome("");
    setModal(true);
  };

  const fecharModal = () => {
    setModal(false);
    setEditando(null);
    setNome("");
    setErroNome("");
  };

  const salvar = async () => {
    if (!validarNome(editando?.id)) return;

    try {
      if (editando) {
        await api.put(`/criancas/${editando.id}`, { nome: nome.trim() });
        setToast({ message: "Criança atualizada", type: "success" });
      } else {
        await api.post("/criancas", { nome: nome.trim() });
        setToast({ message: "Criança cadastrada", type: "success" });
      }

      fecharModal();
      carregar();
    } catch (err) {
      setToast({
        message: err.response?.data?.erro || "Erro ao salvar crianca",
        type: "error",
      });
    }
  };

  const abrirConfirmacao = (crianca) => {
    setSelectedCrianca(crianca);
    setConfirmOpen(true);
  };

  const confirmarExclusao = async () => {
    try {
      await api.delete(`/criancas/${selectedCrianca.id}`);
      setToast({ message: "Crianca excluida", type: "success" });
      carregar();
    } catch (err) {
      setToast({
        message: err.response?.data?.erro || "Erro ao excluir crianca",
        type: "error",
      });
    } finally {
      setConfirmOpen(false);
      setSelectedCrianca(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Crianças</h1>
          <p className="text-gray-500 text-sm">
            Cadastre, edite e remova crianças do sistema.
          </p>
        </div>

        {pode("criancas.criar") && (
          <button
            onClick={novo}
            className="bg-green-600 text-white px-4 py-2 rounded w-full md:w-auto"
          >
            Nova Crianca
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-gray-500">Carregando criancas...</div>
      ) : (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">Nome</th>
                <th className="p-3 w-48">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {criancas.map((crianca) => (
                <tr key={crianca.id} className="border-t">
                  <td className="p-3 font-medium">{crianca.nome}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      {pode("criancas.editar") && (
                        <button
                          onClick={() => editar(crianca)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded"
                        >
                          Editar
                        </button>
                      )}

                      {pode("criancas.excluir") && (
                        <button
                          onClick={() => abrirConfirmacao(crianca)}
                          className="bg-red-600 text-white px-3 py-1 rounded"
                        >
                          Excluir
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {criancas.length === 0 && (
                <tr>
                  <td className="p-4 text-gray-500" colSpan={2}>
                    Nenhuma crianca cadastrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          setSelectedCrianca(null);
        }}
        onConfirm={confirmarExclusao}
        text={`Tem certeza que deseja excluir a crianca "${selectedCrianca?.nome}"?`}
      />

      {modal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">
              {editando ? "Editar Crianca" : "Cadastrar Crianca"}
            </h2>

            <input
              placeholder="Nome da crianca"
              value={nome}
              onChange={(e) => alterarNome(e.target.value)}
              required
              aria-invalid={Boolean(erroNome)}
              className={`w-full p-2 border rounded ${
                erroNome ? "border-red-500" : "mb-4"
              }`}
            />
            {erroNome && (
              <p className="text-red-600 text-sm mt-1 mb-4">{erroNome}</p>
            )}

            <div className="flex flex-col md:flex-row gap-2">
              <button
                onClick={fecharModal}
                className="bg-gray-300 px-4 py-2 rounded w-full"
              >
                Cancelar
              </button>

              <button
                onClick={salvar}
                className="bg-blue-600 text-white px-4 py-2 rounded w-full"
              >
                Salvar
              </button>
            </div>
          </div>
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
