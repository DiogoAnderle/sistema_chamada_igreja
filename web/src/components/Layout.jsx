import { Link, Outlet } from "react-router-dom";
import { useState } from "react";

export default function Layout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-100">
      
      {/* ☰ botão mobile */}
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden fixed top-4 left-4 z-50 bg-blue-600 text-white px-3 py-2 rounded"
      >
        ☰
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 h-full w-64 bg-white shadow p-4 transform transition-transform z-40 ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <h2 className="text-xl font-bold mb-6">Sistema</h2>

        <nav className="flex flex-col gap-2">
          <Link to="/dashboard" className="p-2 rounded hover:bg-gray-200">
            Dashboard
          </Link>

          <Link to="/professores" className="p-2 rounded hover:bg-gray-200">
            Professores
          </Link>
        </nav>
      </aside>

      {/* Conteúdo */}
      <main className="flex-1 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
}