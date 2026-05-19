import { Navigate } from "react-router-dom";

// Mantido para compatibilidade. Novas rotas criticas devem usar ProtectedRoute.
export default function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
