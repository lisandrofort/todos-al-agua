import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { visibleNavLinks } from "../utils/navLinks";
import "./Footer.css";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
      <path
        fill="currentColor"
        d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0 0 22 12z"
      />
    </svg>
  );
}

export default function Footer({ links }) {
  const { user, hasPermission } = useAuth();
  const visibleLinks = visibleNavLinks(
    links,
    user,
    hasPermission("acceso_admin"),
  );

  return (
    <footer className="home-footer">
      <div className="container footer-inner">
        <div className="footer-grid">
          <section className="footer-col">
            <h3>Secciones</h3>
            <nav className="footer-secciones" aria-label="Enlaces del pie">
              {visibleLinks.map((link) => {
                if (link.href.startsWith("/")) {
                  return (
                    <Link key={link.href} to={link.href}>
                      {link.label}
                    </Link>
                  );
                }

                return (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
                );
              })}
            </nav>
          </section>

          <section className="footer-col">
            <h3>Contacto</h3>
            <a href="mailto:example@gmail.com">example@gmail.com</a>
            <p>Necochea, Buenos Aires</p>
          </section>

          <section className="footer-col">
            <h3>Seguinos en redes</h3>
            <div className="footer-redes">
              <a
                href="https://www.instagram.com/cantinaelmuelle/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://www.facebook.com/cantinaelmuelle"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <FacebookIcon />
              </a>
            </div>
          </section>
        </div>

        <p className="footer-copyright">
          © {new Date().getFullYear()} Todos al Agua. Todos los derechos
          reservados.
        </p>
      </div>
    </footer>
  );
}
