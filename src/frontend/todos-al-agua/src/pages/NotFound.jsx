import { Link, useLocation } from "react-router";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useAuth } from "../auth/AuthContext";
import "../theme.css";
import "../pages/Home.css";
import "../pages/Admin.css";
import { linksPara } from "../utils/navLinks";

const navLinks = linksPara("404");

export default function NotFound() {
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();

  let from = null;
  if (location.state !== null && location.state !== undefined) {
    from = location.state.from;
  }

  let mensaje;
  if (from) {
    mensaje = (
      <>
        No pudimos encontrar <code>{from}</code>, o tu cuenta no tiene
        permisos para verla.
      </>
    );
  } else {
    mensaje = <>La página que buscás no existe o no tenés permisos para verla.</>;
  }

  let accion;
  if (isAuthenticated) {
    accion = (
      <button className="btn btn-danger" type="button" onClick={logout}>
        Cerrar sesión
      </button>
    );
  } else {
    accion = (
      <Link className="btn btn-primary" to="/login">
        Iniciar sesión
      </Link>
    );
  }

  return (
    <div className="home admin-page">
      <Header
        links={navLinks}
        logoHref="/"
        cta={{ href: "/", label: "Volver al inicio" }}
      />

      <main className="admin-main">
        <div className="container">
          <div className="sin-acceso">
            <h1 className="text-title">Página no encontrada</h1>
            <p className="admin-panel-copy">
              {mensaje}
            </p>

            <div className="admin-actions">
              <Link className="btn btn-primary" to="/">
                Volver al inicio
              </Link>
              {accion}
            </div>
          </div>
        </div>
      </main>

      <Footer links={navLinks} />
    </div>
  );
}
