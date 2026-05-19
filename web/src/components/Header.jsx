import { useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();
  const nome = localStorage.getItem("nome");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
      <h2 className="font-semibold text-lg">Criancas</h2>

      <div className="flex items-center gap-4">
        <span className="text-gray-600">Ola, {nome}</span>

        <button
          onClick={logout}
          className="bg-gray-800 text-white px-4 py-2 rounded"
        >
          Sair
        </button>
      </div>
    </div>
  );
}
