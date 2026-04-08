import { Outlet, useNavigate } from "react-router-dom";

export default function App() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const nome = localStorage.getItem("nome");

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow px-6 py-4 flex justify-between">
        <div>
          <h1 className="font-bold">Sistema Igreja</h1>
          <p className="text-sm text-gray-500">Olá, {nome}</p>
        </div>

        <div className="flex gap-2">
          <button onClick={() => navigate("/dashboard")}>
            Dashboard
          </button>

          <button onClick={() => navigate("/professores")}>
            Professores
          </button>

          <button onClick={logout}>Sair</button>
        </div>
      </div>

      <div className="p-6">
        <Outlet />
      </div>
    </div>
  );
} 