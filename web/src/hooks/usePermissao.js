import { useEffect, useMemo, useState } from "react";
import api from "../services/api";

function lerUsuarioLocal() {
  try {
    return JSON.parse(localStorage.getItem("usuario") || "null");
  } catch {
    return null;
  }
}

export function usePermissao() {
  const [usuario, setUsuario] = useState(() => lerUsuarioLocal());
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("token")));

  useEffect(() => {
    let ativo = true;

    if (!localStorage.getItem("token")) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((res) => {
        if (!ativo) return;
        setUsuario(res.data);
        localStorage.setItem("usuario", JSON.stringify(res.data));
      })
      .catch(() => {
        if (!ativo) return;
        setUsuario(null);
      })
      .finally(() => {
        if (ativo) setLoading(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  const permissoes = useMemo(
    () => new Set(usuario?.permissoes || []),
    [usuario]
  );

  const pode = (permissao) => permissoes.has(permissao);
  const temRole = (...roles) => roles.includes(usuario?.role);

  return {
    usuario,
    permissoes: usuario?.permissoes || [],
    loading,
    pode,
    temRole,
  };
}
