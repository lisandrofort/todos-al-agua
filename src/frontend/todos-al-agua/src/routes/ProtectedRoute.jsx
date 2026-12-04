// Ruta privada: exige sesión y, si se indica, un permiso concreto.
// Sin sesión → /login (guardando la URL original); sin permiso → pantalla 403.
// Se usa en routes/index.jsx para /admin y sus secciones
// (usuarios, menú y huerta).
import { Link, Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/AuthContext";

export default function ProtectedRoute({ requiredPermission }) {
  const { isAuthenticated, hasPermission } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (requiredPermission) {
    if (!hasPermission(requiredPermission)) {
      return (
        <main className="admin-main">
          <div className="container">
            <div className="sin-acceso">
              <h1 className="text-title">403 · Sin permisos</h1>
              <p className="admin-panel-copy">
                No tenés permisos para ver esta sección.
              </p>
              <div className="admin-actions">
                <Link className="btn btn-primary" to="/">
                  Volver al inicio
                </Link>
              </div>
            </div>
          </div>
        </main>
      );
    }
  }

  return <Outlet />;
}
