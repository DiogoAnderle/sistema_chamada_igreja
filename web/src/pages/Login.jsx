import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import PWAInstallPrompt from "../components/PWAInstallPrompt";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  const navigate = useNavigate();

  // 🔥 evita ficar na tela de login se já estiver logado
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/home");
    }
  }, [navigate]);

  const entrar = async () => {
    try {
      const res = await api.post("/auth/login", {
        email,
        senha,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("nome", res.data.nome);
      localStorage.setItem("usuario", JSON.stringify(res.data.usuario));

      navigate("/home");
    } catch {
      setErro("Email ou senha inválidos");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Login do Professor
        </h1>

        {erro && (
          <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">
            {erro}
          </div>
        )}

        <input
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-3 p-2 border rounded"
        />

        <input
          type="password"
          placeholder="Senha"
          onChange={(e) => setSenha(e.target.value)}
          className="w-full mb-4 p-2 border rounded"
        />

        <button
          onClick={entrar}
          className="w-full bg-blue-600 text-white p-2 rounded"
        >
          Entrar
        </button>
      </div>
      <PWAInstallPrompt />
    </div>
  );
}
