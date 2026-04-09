import { useEffect, useState } from "react";
import api from "../services/api";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";

export default function Professores() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const [toast, setToast] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const carregar = async () => {
    const res = await api.get("/professores");
    setLista(res.data);
  };

  useEffect(() => {
    carregar();
  }, []);

  // 🔥 ABRIR MODAL (CRIAR)
  const novo = () => {
    setEditando(null);
    setNome("");
    setEmail("");
    setSenha("");
    setModal(true);
  };

  // 🔥 ABRIR MODAL (EDITAR)
  const editar = (p) => {
    setEditando(p);
    setNome(p.nome);
    setEmail(p.email);
    setSenha("");
    setModal(true);
  };

  // 💾 SALVAR (CREATE ou UPDATE)
  const salvar = async () => {
    if (editando) {
      await api.put(`/professores/${editando.id}`, {
        nome,
        email,
        senha,
      });
    } else {
      await api.post("/professores", {
        nome,
        email,
        senha,
      });
    }

    setModal(false);
    carregar();
  };

  const abrirConfirmacao = (id) => {
    setSelectedId(id);
    setConfirmOpen(true);
  };

  const confirmarExclusao = async () => {
    try {
      await api.delete(`/professores/${selectedId}`);

      setToast({ message: "Professor excluído com sucesso", type: "success" });
      carregar();
    } catch (err) {
      setToast({
        message: err.response?.data?.erro || "Erro ao excluir",
        type: "error",
      });
    }

    setConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:justify-between gap-3">
        <h1 className="text-2xl font-bold">Professores</h1>

        <button
          onClick={novo}
          className="bg-blue-600 text-white px-4 py-2 rounded w-full md:w-auto"
        >
          Novo Professor
        </button>
      </div>
      {/* 📱 MOBILE */}
      <div className="grid gap-3 md:hidden">
        {lista.map((p) => (
          <div key={p.id} className="bg-white p-4 rounded shadow">
            <p className="font-semibold">{p.nome}</p>
            <p className="text-sm text-gray-500">{p.email}</p>

            <div className="flex gap-2 mt-3">
              <button
                onClick={() => editar(p)}
                className="bg-yellow-500 text-white px-3 py-2 rounded w-[50%]"
              >
                Editar
              </button>

              <button
                onClick={() => abrirConfirmacao(p.id)}
                className="bg-red-500 text-white px-3 py-2 rounded w-[50%]"
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
      {/* 💻 DESKTOP */}
      <div className="hidden md:block bg-white rounded shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Nome</th>
              <th className="p-3">Email</th>
              <th className="p-3 w-40">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3">{p.nome}</td>
                <td className="p-3">{p.email}</td>
                <td className="p-3 flex gap-2">
                  <button
                    onClick={() => editar(p)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded"
                  >
                    Editar
                  </button>

                  <button
                    onClick={() => deletar(p.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
      {/* 📦 MODAL */}
      {modal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">
              {editando ? "Editar Professor" : "Novo Professor"}
            </h2>

            <input
              placeholder="Nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full mb-3 p-2 border rounded"
            />

            <input
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mb-3 p-2 border rounded"
            />

            <input
              type="password"
              placeholder="Senha (opcional ao editar)"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full mb-4 p-2 border rounded"
            />

            <div className="flex flex-col md:flex-row gap-2">
              <button
                onClick={() => setModal(false)}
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
    </div>
  );
}
