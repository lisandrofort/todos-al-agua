const AUTH_LINKS = ["/login", "/registro"];

const HOME = { href: "/", label: "Home" };
const CANTINA = { href: "/cantina", label: "Cantina" };
const PANIFICADORA = { href: "/panificadora", label: "Panificadora" };
const HUERTA = { href: "/huerta", label: "Huerta" };

// La navegación es la misma en todo el sitio: los botones no se mueven
// ni desaparecen; NavLink marca cuál está activo.
const NAV_LINKS = [HOME, CANTINA, PANIFICADORA, HUERTA];

export function linksPara() {
  return NAV_LINKS;
}

export function visibleNavLinks(links, user, canAccessAdmin) {
  const filtered = user
    ? links.filter((link) => !AUTH_LINKS.includes(link.href))
    : links;

  if (!canAccessAdmin) {
    return filtered;
  }

  if (filtered.some((link) => link.href === "/admin")) {
    return filtered;
  }

  return [...filtered, { href: "/admin", label: "Admin" }];
}

export function visibleCta(cta, user) {
  if (user && AUTH_LINKS.includes(cta.href)) {
    return { href: "/", label: "Volver al inicio" };
  }

  return cta;
}
