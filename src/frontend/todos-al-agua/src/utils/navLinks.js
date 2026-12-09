const AUTH_LINKS = ["/login", "/registro"];

const HOME = { href: "/", label: "Home" };
const CANTINA = { href: "/cantina", label: "Cantina" };
const PANIFICADORA = { href: "/panificadora", label: "Panificadora" };
const HUERTA = { href: "/huerta", label: "Huerta" };
const LOGIN = { href: "/login", label: "Iniciar sesión" };

// Oculta los enlaces de acceso al tener sesión y agrega Admin con permiso.
const NAV_LINKS = [HOME, CANTINA, PANIFICADORA, HUERTA, LOGIN];

export function linksPara() {
  return NAV_LINKS;
}

export function visibleNavLinks(links, user, canAccessAdmin) {
  let visibleLinks = links;
  if (user) {
    visibleLinks = [];
    for (const link of links) {
      if (!AUTH_LINKS.includes(link.href)) {
        visibleLinks.push(link);
      }
    }
  }

  if (!canAccessAdmin) {
    return visibleLinks;
  }
  for (const link of visibleLinks) {
    if (link.href === "/admin") {
      return visibleLinks;
    }
  }
  return [...visibleLinks, { href: "/admin", label: "Admin" }];
}

export function visibleCta(cta, user) {
  if (user && AUTH_LINKS.includes(cta.href)) {
    return { href: "/", label: "Volver al inicio" };
  }
  return cta;
}
