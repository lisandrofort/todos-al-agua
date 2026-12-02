// Ruta privada: exige sesión y, si se indica, un permiso concreto.
// Sin sesión → /login (guardando la URL original); sin permiso → /404.
// Se usa en routes/index.jsx para /admin y sus secciones
// (usuarios, menú y huerta).
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/AuthContext";

export default function ProtectedRoute({ requiredPermission }) {
  const { isAuthenticated, hasPermission } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/404" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
