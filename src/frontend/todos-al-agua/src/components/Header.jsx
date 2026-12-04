import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { visibleCta, visibleNavLinks } from "../utils/navLinks";
import Button from "../ui/Button";
import Logo from "../ui/Logo";
import "./Header.css";

// El enlace activo resalta con esta clase; si no está activo no devuelve nada.
function claseNavLink(estado) {
  if (estado.isActive) {
    return "is-active";
  }
  return undefined;
}

function MenuIcon({ open }) {
  let trazos;
  if (open) {
    trazos = (
      <>
        <path d="M5 5l14 14" />
        <path d="M19 5 5 19" />
      </>
    );
  } else {
    trazos = (
      <>
        <path d="M4 7h16" />
        <path d="M4 12h16" />
        <path d="M4 17h16" />
      </>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="24" height="24">
      {trazos}
    </svg>
  );
}

export default function Header({
  links,
  cta = { href: "#contacto", label: "Inscribite" },
  logoHref = "#inicio",
}) {
  const { user, hasPermission, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const visibleLinks = visibleNavLinks(
    links,
    user,
    hasPermission("acceso_admin"),
  );
  const headerCta = visibleCta(cta, user);

  function handleLogout() {
    setMenuOpen(false);
    logout();
  }

  useEffect(() => {
    if (!menuOpen) return undefined;
    function alPresionar(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [menuOpen]);

  function renderLink(link) {
    if (link.href.startsWith("/")) {
      return (
        <NavLink
          key={link.href}
          to={link.href}
          end={link.href === "/"}
          className={claseNavLink}
          onClick={() => setMenuOpen(false)}
        >
          {link.label}
        </NavLink>
      );
    }

    return (
      <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
        {link.label}
      </a>
    );
  }

  const linkItems = visibleLinks.map(renderLink);
  const mobileLinks = visibleLinks
    .filter((link) => !["/login", "/registro"].includes(link.href))
    .map(renderLink);

  let accesoEscritorio;
  if (user) {
    accesoEscritorio = (
      <button
        className="header-login header-logout"
        type="button"
        onClick={handleLogout}
      >
        Cerrar sesión
      </button>
    );
  } else {
    accesoEscritorio = (
      <NavLink className="header-login" to="/login">
        Iniciar sesión
      </NavLink>
    );
  }

  let accesoMovil;
  if (user) {
    accesoMovil = (
      <button className="header-mobile-logout" type="button" onClick={handleLogout}>
        Cerrar sesión
      </button>
    );
  } else {
    accesoMovil = (
      <NavLink
        className="header-mobile-login"
        to="/login"
        onClick={() => setMenuOpen(false)}
      >
        Iniciar sesión
      </NavLink>
    );
  }

  let etiquetaMenu = "Abrir menú";
  if (menuOpen) {
    etiquetaMenu = "Cerrar menú";
  }

  let claseMenuMovil = "header-mobile-nav";
  if (menuOpen) {
    claseMenuMovil += " is-open";
  }

  return (
    <header className="home-header">
      <div className="container header-inner">
        <Logo href={logoHref} />

        <nav className="home-nav" aria-label="Secciones">
          {linkItems}
        </nav>

        {accesoEscritorio}

        <Button href={headerCta.href} className="header-cta">
          {headerCta.label}
        </Button>

        <button
          className="header-menu-toggle"
          type="button"
          aria-label={etiquetaMenu}
          aria-expanded={menuOpen}
          aria-controls="header-mobile-menu"
          onClick={() => setMenuOpen((current) => !current)}
        >
          <MenuIcon open={menuOpen} />
        </button>
      </div>

      <nav
        id="header-mobile-menu"
        className={claseMenuMovil}
        aria-label="Navegación móvil"
        hidden={!menuOpen}
      >
        <div className="container header-mobile-inner">
          {mobileLinks}
          {accesoMovil}
          <Button href={headerCta.href} className="header-mobile-cta">
            {headerCta.label}
          </Button>
        </div>
      </nav>
    </header>
  );
}
