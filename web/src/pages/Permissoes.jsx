import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Toast from "../components/Toast";

export default function Permissoes() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissoes, setPermissoes] = useState([]);
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [busca, setBusca] = useState("");
  const [filtroRole, setFiltroRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ roleId: "", individuais: {} });

  const carregar = async () => {
    setLoading(true);
    try {
      const [rolesRes, permissoesRes, usuariosRes] = await Promise.all([
        api.get("/permissoes/roles"),
        api.get("/permissoes"),
        api.get("/permissoes/usuarios"),
      ]);

      setRoles(rolesRes.data);
      setPermissoes(permissoesRes.data);
      setUsuarios(usuariosRes.data);

      const primeiro = usuariosRes.data[0];
      if (primeiro) {
        selecionarUsuario(primeiro, usuariosRes.data);
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.erro || "Erro ao carregar permissoes",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const usuariosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return usuarios.filter((usuario) => {
      const bateBusca =
        usuario.nome.toLowerCase().includes(termo) ||
        usuario.email.toLowerCase().includes(termo);
      const bateRole = !filtroRole || usuario.role?.nome === filtroRole;

      return bateBusca && bateRole;
    });
  }, [usuarios, busca, filtroRole]);

  const selecionado = usuarios.find((usuario) => usuario.id === selecionadoId);

  const roleSelecionada = roles.find((role) => role.id === Number(form.roleId));
  const permissoesDaRole = new Set(
    roleSelecionada?.permissoes.map((item) => item.permissao.chave) || []
  );

  const finaisPreview = useMemo(() => {
    const finais = new Set(permissoesDaRole);

    for (const [permissaoId, permitido] of Object.entries(form.individuais)) {
      const permissao = permissoes.find((item) => item.id === Number(permissaoId));
      if (!permissao) continue;

      if (permitido === true) finais.add(permissao.chave);
      if (permitido === false) finais.delete(permissao.chave);
    }

    return finais;
  }, [form, permissoes, roleSelecionada]);

  function selecionarUsuario(usuario, base = usuarios) {
    const atual = base.find((item) => item.id === usuario.id) || usuario;
    const individuais = {};

    for (const item of atual.permissoes || []) {
      individuais[item.permissaoId] = item.permitido;
    }

    setSelecionadoId(atual.id);
    setForm({
      roleId: atual.roleId || "",
      individuais,
    });
  }

  function alterarIndividual(permissaoId, valor) {
    setForm((atual) => {
      const individuais = { ...atual.individuais };

      if (valor === "padrao") {
        delete individuais[permissaoId];
      } else {
        individuais[permissaoId] = valor === "permitir";
      }

      return { ...atual, individuais };
    });
  }

  async function salvar() {
    if (!selecionado) return;

    setSalvando(true);
    try {
      const permissoesIndividuais = Object.entries(form.individuais).map(
        ([permissaoId, permitido]) => ({
          permissaoId: Number(permissaoId),
          permitido,
        })
      );

      await api.put(`/permissoes/usuarios/${selecionado.id}`, {
        roleId: Number(form.roleId),
        permissoesIndividuais,
      });

      setToast({ message: "Permissoes salvas com sucesso", type: "success" });
      await carregar();
    } catch (err) {
      setToast({
        message: err.response?.data?.erro || "Erro ao salvar permissoes",
        type: "error",
      });
    } finally {
      setSalvando(false);
    }
  }

  if (loading) {
    return <div className="text-gray-500">Carregando permissoes...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Configuracao de Permissoes</h1>
        <p className="text-sm text-gray-500">
          Roles definem o padrao. Permissoes individuais liberam ou bloqueiam excecoes.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(280px,380px)_1fr]">
        <section className="bg-white rounded shadow p-4 space-y-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar usuario"
              className="border rounded p-2 w-full"
            />

            <select
              value={filtroRole}
              onChange={(e) => setFiltroRole(e.target.value)}
              className="border rounded p-2 w-full"
            >
              <option value="">Todas as roles</option>
              {roles.map((role) => (
                <option key={role.id} value={role.nome}>
                  {role.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left bg-gray-100">
                <tr>
                  <th className="p-2">Usuario</th>
                  <th className="p-2">Role</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map((usuario) => (
                  <tr
                    key={usuario.id}
                    onClick={() => selecionarUsuario(usuario)}
                    className={`border-t cursor-pointer ${
                      selecionadoId === usuario.id ? "bg-blue-50" : "hover:bg-gray-50"
                    }`}
                  >
                    <td className="p-2">
                      <p className="font-medium">{usuario.nome}</p>
                      <p className="text-xs text-gray-500">{usuario.email}</p>
                    </td>
                    <td className="p-2">{usuario.role?.nome || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white rounded shadow p-4 space-y-4">
          {!selecionado ? (
            <p className="text-gray-500">Selecione um usuario.</p>
          ) : (
            <>
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{selecionado.nome}</h2>
                  <p className="text-sm text-gray-500">{selecionado.email}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={form.roleId}
                    onChange={(e) =>
                      setForm((atual) => ({ ...atual, roleId: e.target.value }))
                    }
                    className="border rounded p-2 min-w-44"
                  >
                    <option value="">Sem role</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.nome}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={salvar}
                    disabled={salvando || !form.roleId}
                    className="bg-blue-600 disabled:bg-gray-300 text-white px-4 py-2 rounded"
                  >
                    {salvando ? "Salvando..." : "Salvar alteracoes"}
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 text-left">
                    <tr>
                      <th className="p-2">Permissao</th>
                      <th className="p-2">Role</th>
                      <th className="p-2">Individual</th>
                      <th className="p-2">Final</th>
                    </tr>
                  </thead>
                  <tbody>
                    {permissoes.map((permissao) => {
                      const valorIndividual = form.individuais[permissao.id];
                      const estado =
                        valorIndividual === undefined
                          ? "padrao"
                          : valorIndividual
                          ? "permitir"
                          : "negar";

                      return (
                        <tr key={permissao.id} className="border-t">
                          <td className="p-2">
                            <p className="font-medium">{permissao.chave}</p>
                            <p className="text-xs text-gray-500">
                              {permissao.descricao}
                            </p>
                          </td>
                          <td className="p-2">
                            {permissoesDaRole.has(permissao.chave) ? "Sim" : "Nao"}
                          </td>
                          <td className="p-2">
                            <select
                              value={estado}
                              onChange={(e) =>
                                alterarIndividual(permissao.id, e.target.value)
                              }
                              className="border rounded p-2"
                            >
                              <option value="padrao">Padrao</option>
                              <option value="permitir">Permitir</option>
                              <option value="negar">Negar</option>
                            </select>
                          </td>
                          <td className="p-2">
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                finaisPreview.has(permissao.chave)
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {finaisPreview.has(permissao.chave)
                                ? "Permitida"
                                : "Bloqueada"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>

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
