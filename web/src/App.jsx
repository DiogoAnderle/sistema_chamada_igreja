import { useEffect, useRef, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { usePermissao } from "./hooks/usePermissao";
import PWAInstallPrompt from "./components/PWAInstallPrompt";

export default function App() {
  const navigate = useNavigate();
  const { pode } = usePermissao();
  const [menuAberto, setMenuAberto] = useState(false);
  const [usuarioMenuAberto, setUsuarioMenuAberto] = useState(false);
  const usuarioMenuRef = useRef(null);

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const navegarPara = (rota) => {
    navigate(rota);
    setMenuAberto(false);
  };

  const nome = localStorage.getItem("nome");

  useEffect(() => {
    const fecharAoClicarFora = (event) => {
      if (
        usuarioMenuRef.current &&
        !usuarioMenuRef.current.contains(event.target)
      ) {
        setUsuarioMenuAberto(false);
      }
    };

    document.addEventListener("mousedown", fecharAoClicarFora);
    return () => document.removeEventListener("mousedown", fecharAoClicarFora);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow px-6 py-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-bold">Sistema Igreja</h1>
          <div className="relative mt-1" ref={usuarioMenuRef}>
            <button
              type="button"
              className={`flex items-center gap-1 rounded px-2 py-1 text-sm transition ${
                usuarioMenuAberto
                  ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-900 hover:ring-1 hover:ring-gray-200"
              }`}
              aria-haspopup="menu"
              aria-expanded={usuarioMenuAberto}
              onClick={() => setUsuarioMenuAberto((aberto) => !aberto)}
            >
              <span>Ola, {nome || "Usuario"}</span>
              <span
                aria-hidden="true"
                className={`h-2 w-2 border-b-2 border-r-2 transition-transform ${
                  usuarioMenuAberto
                    ? "-rotate-135 border-blue-700"
                    : "rotate-45 border-current"
                }`}
              />
            </button>

            {usuarioMenuAberto && (
              <div className="absolute left-0 top-full z-50 mt-2 w-44 rounded border border-gray-200 bg-white py-1 shadow-lg">
                <button
                  type="button"
                  className="block w-full px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
                  onClick={() => {
                    setUsuarioMenuAberto(false);
                    navegarPara("/meu-cadastro");
                  }}
                >
                  Meu Cadastro
                </button>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          className="flex h-10 w-10 flex-col items-center justify-center gap-1 rounded border border-gray-300 md:hidden"
          aria-label="Abrir menu"
          aria-expanded={menuAberto}
          onClick={() => setMenuAberto((aberto) => !aberto)}
        >
          <span className="h-0.5 w-5 bg-gray-700" />
          <span className="h-0.5 w-5 bg-gray-700" />
          <span className="h-0.5 w-5 bg-gray-700" />
        </button>

        <div
          className={`w-full flex-col gap-2 md:flex md:w-auto md:flex-row ${
            menuAberto ? "flex" : "hidden"
          }`}
        >
          <button onClick={() => navegarPara("/home")}>Home</button>

          {pode("criancas.visualizar") && (
            <button onClick={() => navegarPara("/criancas")}>Crianças</button>
          )}

          {pode("usuarios.visualizar") && (
            <button onClick={() => navegarPara("/professores")}>
              Professores
            </button>
          )}

          {pode("permissoes.editar") && (
            <button onClick={() => navegarPara("/configuracoes/permissoes")}>
              Permissoes
            </button>
          )}

          <button onClick={logout}>Sair</button>
        </div>
      </div>

      <div className="p-6">
        <Outlet />
      </div>

      <PWAInstallPrompt />
    </div>
  );
}
