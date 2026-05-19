import { useEffect, useState } from "react";
import api from "../services/api";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";
import { usePermissao } from "../hooks/usePermissao";

export default function Professores() {
  const { pode } = usePermissao();
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState({});

  const [toast, setToast] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedProfessor, setSelectedProfessor] = useState(null);

  const carregar = async () => {
    const res = await api.get("/professores");
    setLista(res.data);
  };
  const validar = () => {
    const novosErros = {};
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nomeLimpo) {
      novosErros.nome = "Nome é obrigatório";
    }

    if (!emailLimpo) {
      novosErros.email = "Email é obrigatório";
    } else if (!emailValido.test(emailLimpo)) {
      novosErros.email = "Informe um email válido";
    } else {
      const emailJaExiste = lista.some(
        (professor) =>
          professor.email?.trim().toLowerCase() === emailLimpo &&
          professor.id !== editando?.id
      );

      if (emailJaExiste) {
        novosErros.email = "Já existe um professor com este email";
      }
    }

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  useEffect(() => {
    api.get("/professores").then((res) => setLista(res.data));
  }, []);

  // 🔥 ABRIR MODAL (CRIAR)
  const novo = () => {
    setEditando(null);
    setNome("");
    setEmail("");
    setSenha("");
    setErros({});
    setModal(true);
  };

  // 🔥 ABRIR MODAL (EDITAR)
  const editar = (p) => {
    setEditando(p);
    setNome(p.nome);
    setEmail(p.email);
    setSenha("");
    setErros({});
    setModal(true);
  };
  // 💾 SALVAR (CREATE ou UPDATE)
  const salvar = async () => {
    if (!validar()) return;

    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim();

    try {
      if (editando) {
        await api.put(`/professores/${editando.id}`, {
          nome: nomeLimpo,
          email: emailLimpo,
          senha,
        });

        setToast({
          message: "Professor atualizado com sucesso",
          type: "success",
        });
      } else {
        await api.post("/professores", {
          nome: nomeLimpo,
          email: emailLimpo,
          senha,
        });

        setToast({ message: "Professor criado com sucesso", type: "success" });
      }

      setModal(false);
      carregar();
    } catch (err) {
      setToast({
        message: err.response?.data?.erro || "Erro ao salvar professor",
        type: "error",
      });
    }
  };

  const abrirConfirmacao = (professor) => {
    setSelectedProfessor(professor);
    setConfirmOpen(true);
  };

  const confirmarExclusao = async () => {
    try {
      await api.delete(`/professores/${selectedProfessor.id}`);

      setToast({ message: "Professor excluído com sucesso", type: "success" });
      carregar();
    } catch (err) {
      setToast({
        message: err.response?.data?.erro || "Erro ao excluir",
        type: "error",
      });
    }

    setConfirmOpen(false);
    setSelectedProfessor(null);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:justify-between gap-3">
        <h1 className="text-2xl font-bold">Professores</h1>

        {pode("professores.criar") && (
          <button
            onClick={novo}
            className="bg-blue-600 text-white px-4 py-2 rounded w-full md:w-auto"
          >
            Novo Professor
          </button>
        )}
      </div>
      {/* 📱 MOBILE */}
      <div className="grid gap-3 md:hidden">
        {lista.map((p) => (
          <div key={p.id} className="bg-white p-4 rounded shadow">
            <p className="font-semibold">{p.nome}</p>
            <p className="text-sm text-gray-500">{p.email}</p>

            <div className="flex gap-2 mt-3">
              {pode("professores.editar") && (
                <button
                  onClick={() => editar(p)}
                  className="bg-yellow-500 text-white px-3 py-2 rounded w-[50%]"
                >
                  Editar
                </button>
              )}

              {pode("professores.excluir") && (
                <button
                  onClick={() => abrirConfirmacao(p)}
                  className="bg-red-500 text-white px-3 py-2 rounded w-[50%]"
                >
                  Excluir
                </button>
              )}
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
                  {pode("professores.editar") && (
                    <button
                      onClick={() => editar(p)}
                      className="bg-yellow-500 text-white px-3 py-1 rounded"
                    >
                      Editar
                    </button>
                  )}

                  {pode("professores.excluir") && (
                    <button
                      onClick={() => abrirConfirmacao(p)}
                      className="bg-red-600 text-white px-3 py-1 rounded"
                    >
                      Excluir
                    </button>
                  )}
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
        onClose={() => {
          setConfirmOpen(false);
          setSelectedProfessor(null);
        }}
        onConfirm={confirmarExclusao}
        text={`Tem certeza que deseja excluir o professor "${selectedProfessor?.nome}"?`}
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
              onChange={(e) => {
                setNome(e.target.value);
                setErros((atual) => ({ ...atual, nome: null }));
              }}
              className={`w-full p-2 border rounded ${
                erros.nome ? "border-red-500" : "mb-3"
              }`}
            />
            {erros.nome && (
              <p className="text-red-600 text-sm mt-1 mb-3">{erros.nome}</p>
            )}

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErros((atual) => ({ ...atual, email: null }));
              }}
              className={`w-full p-2 border rounded ${
                erros.email ? "border-red-500" : "mb-3"
              }`}
            />
            {erros.email && (
              <p className="text-red-600 text-sm mt-1 mb-3">{erros.email}</p>
            )}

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
