// Ruta para visitantes: deja ver /login y /registro.
// Si el usuario ya inició sesión, lo redirige al panel.
// Se usa en routes/index.jsx para envolver /login y /registro.
// GuestRoute decide si podés ver la página: sin sesión muestra login / registro; con sesión te manda al panel.
import { Navigate, Outlet } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { destinoInicial } from "../auth/permissions";

export default function GuestRoute() {
  const { isAuthenticated, hasPermission } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={destinoInicial(hasPermission)} replace />;
  }

  return <Outlet />;
}
