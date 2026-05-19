import { Navigate } from "react-router-dom";
import { usePermissao } from "../hooks/usePermissao";

export default function ProtectedRoute({ children, permissao, roles = [] }) {
  const token = localStorage.getItem("token");
  const { loading, pode, temRole } = usePermissao();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-gray-500">
        Carregando acesso...
      </div>
    );
  }

  if (permissao && !pode(permissao)) {
    return <Navigate to="/home" replace />;
  }

  if (roles.length > 0 && !temRole(...roles)) {
    return <Navigate to="/home" replace />;
  }

  return children;
}
