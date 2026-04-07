import { useState } from "react";
import axios from "axios";

const API = "http://192.168.0.124:3000";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  const entrar = async () => {
    setErro("");
    setLoading(true);

    try {
      const res = await axios.post(`${API}/auth/login`, {
        email,
        senha
      });

      localStorage.setItem("token", res.data.token);

      onLogin();
    } catch (err) {
      setErro("Email ou senha inválidos");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
        
        <h1 className="text-2xl font-bold mb-6 text-center">
          Login do Professor
        </h1>

        {erro && (
          <div className="bg-red-100 text-red-700 p-2 mb-4 rounded text-sm">
            {erro}
          </div>
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-3 p-2 border rounded"
        />

        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="w-full mb-4 p-2 border rounded"
        />

        <button
          onClick={entrar}
          disabled={loading}
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>

        <p className="text-xs text-gray-400 mt-4 text-center">
          Sistema de chamada - Igreja
        </p>
      </div>
    </div>
  );
}