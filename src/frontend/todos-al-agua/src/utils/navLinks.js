const AUTH_LINKS = ["/login", "/registro"];

const HOME = { href: "/", label: "Home" };
const CANTINA = { href: "/cantina", label: "Cantina" };
const PANIFICADORA = { href: "/panificadora", label: "Panificadora" };
const HUERTA = { href: "/huerta", label: "Huerta" };
const LOGIN = { href: "/login", label: "Iniciar sesión" };
const REGISTRO = { href: "/registro", label: "Registrarse" };

// La navegación es la misma en todo el sitio: los botones no se mueven
// ni desaparecen; NavLink marca cuál está activo.
const NAV_LINKS = [HOME, CANTINA, PANIFICADORA, HUERTA, LOGIN, REGISTRO];

export function linksPara() {
  return NAV_LINKS;
}

export function visibleNavLinks(links, user, canAccessAdmin) {
  if (!canAccessAdmin) {
    return links;
  }
  if (links.some((link) => link.href === "/admin")) {
    return links;
  }
  return [...links, { href: "/admin", label: "Admin" }];
}

export function visibleCta(cta, user) {
  if (user && AUTH_LINKS.includes(cta.href)) {
    return { href: "/", label: "Volver al inicio" };
  }
  return cta;
}
