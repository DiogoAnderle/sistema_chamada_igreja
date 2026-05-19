import { useEffect, useState } from "react";
import api from "../services/api";
import Toast from "../components/Toast";

export default function Perfil() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const usuario = JSON.parse(localStorage.getItem("usuario") || "null");

    if (usuario) {
      setNome(usuario.nome || "");
      setEmail(usuario.email || "");
      return;
    }

    api.get("/auth/me").then((res) => {
      setNome(res.data.nome || "");
      setEmail(res.data.email || "");
      localStorage.setItem("usuario", JSON.stringify(res.data));
      localStorage.setItem("nome", res.data.nome || "");
    });
  }, []);

  function validar() {
    const novosErros = {};
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nomeLimpo) {
      novosErros.nome = "Nome e obrigatorio";
    }

    if (!emailLimpo) {
      novosErros.email = "Email e obrigatorio";
    } else if (!emailValido.test(emailLimpo)) {
      novosErros.email = "Informe um email valido";
    }

    if (senha && senha.length < 6) {
      novosErros.senha = "A senha deve ter pelo menos 6 caracteres";
    }

    if (senha !== confirmarSenha) {
      novosErros.confirmarSenha = "As senhas nao conferem";
    }

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function salvar(e) {
    e.preventDefault();

    if (!validar()) return;

    setSalvando(true);

    try {
      const payload = {
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
      };

      if (senha) {
        payload.senha = senha;
      }

      const res = await api.put("/auth/me", payload);

      localStorage.setItem("usuario", JSON.stringify(res.data));
      localStorage.setItem("nome", res.data.nome || "");

      setSenha("");
      setConfirmarSenha("");
      setToast({ message: "Cadastro atualizado com sucesso", type: "success" });
    } catch (err) {
      setToast({
        message: err.response?.data?.erro || "Erro ao atualizar cadastro",
        type: "error",
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="mx-auto flex mt-5 w-full max-w-2xl flex-col justify-center space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Meu Cadastro</h1>
        <p className="text-sm text-gray-500">
          Atualize seus dados de acesso ao sistema.
        </p>
      </div>

      <form onSubmit={salvar} className="bg-white rounded shadow p-4 md:p-6">
        <label className="block mb-4">
          <span className="block text-sm font-medium mb-1">Nome</span>
          <input
            value={nome}
            onChange={(e) => {
              setNome(e.target.value);
              setErros((atual) => ({ ...atual, nome: null }));
            }}
            className={`w-full p-2 border rounded ${
              erros.nome ? "border-red-500" : "border-gray-300"
            }`}
          />
          {erros.nome && (
            <span className="block text-red-600 text-sm mt-1">
              {erros.nome}
            </span>
          )}
        </label>

        <label className="block mb-4">
          <span className="block text-sm font-medium mb-1">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErros((atual) => ({ ...atual, email: null }));
            }}
            className={`w-full p-2 border rounded ${
              erros.email ? "border-red-500" : "border-gray-300"
            }`}
          />
          {erros.email && (
            <span className="block text-red-600 text-sm mt-1">
              {erros.email}
            </span>
          )}
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="block text-sm font-medium mb-1">Nova senha</span>
            <input
              type="password"
              value={senha}
              onChange={(e) => {
                setSenha(e.target.value);
                setErros((atual) => ({
                  ...atual,
                  senha: null,
                  confirmarSenha: null,
                }));
              }}
              placeholder="Deixe em branco para manter"
              className={`w-full p-2 border rounded ${
                erros.senha ? "border-red-500" : "border-gray-300"
              }`}
            />
            {erros.senha && (
              <span className="block text-red-600 text-sm mt-1">
                {erros.senha}
              </span>
            )}
          </label>

          <label className="block">
            <span className="block text-sm font-medium mb-1">
              Confirmar senha
            </span>
            <input
              type="password"
              value={confirmarSenha}
              onChange={(e) => {
                setConfirmarSenha(e.target.value);
                setErros((atual) => ({ ...atual, confirmarSenha: null }));
              }}
              placeholder="Repita a nova senha"
              className={`w-full p-2 border rounded ${
                erros.confirmarSenha ? "border-red-500" : "border-gray-300"
              }`}
            />
            {erros.confirmarSenha && (
              <span className="block text-red-600 text-sm mt-1">
                {erros.confirmarSenha}
              </span>
            )}
          </label>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={salvando}
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-60"
          >
            {salvando ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>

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
