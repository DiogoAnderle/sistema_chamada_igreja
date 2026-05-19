import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "./App";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Professores from "./pages/Professores";
import Criancas from "./pages/Criancas";
import Perfil from "./pages/Perfil";
import PrivateRoute from "./components/PrivateRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import Permissoes from "./pages/Permissoes";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/home" />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "home",
        element: (
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        ),
      },
      {
        path: "criancas",
        element: (
          <ProtectedRoute permissao="criancas.visualizar">
            <Criancas />
          </ProtectedRoute>
        ),
      },
      {
        path: "professores",
        element: (
          <ProtectedRoute permissao="usuarios.visualizar">
            <Professores />
          </ProtectedRoute>
        ),
      },
      {
        path: "meu-cadastro",
        element: (
          <PrivateRoute>
            <Perfil />
          </PrivateRoute>
        ),
      },
      {
        path: "configuracoes/permissoes",
        element: (
          <ProtectedRoute permissao="permissoes.editar">
            <Permissoes />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
