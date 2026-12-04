export const ROLES = {
  ADMIN: "admin",
  CANTINA: "cantina",
  HUERTA: "huerta",
  USUARIO: "usuario",
};

export const PERMISOS = {
  ACCESO_ADMIN: "acceso_admin",
  VER_USUARIOS: "ver_usuarios",
  EDITAR_MENU: "editar_menu",
  EDITAR_HUERTA: "editar_huerta",
  EDITAR_ROLES: "editar_roles",
};

export const ETIQUETAS_PERMISO = {
  [PERMISOS.ACCESO_ADMIN]: "Acceso al panel",
  [PERMISOS.VER_USUARIOS]: "Ver usuarios",
  [PERMISOS.EDITAR_MENU]: "Editar menú de cantina",
  [PERMISOS.EDITAR_HUERTA]: "Editar huerta",
  [PERMISOS.EDITAR_ROLES]: "Cambiar roles",
};

// El backend solo acepta rolAdmin (config.rolAdmin, normalmente "admin") en
// adminOnly. Darle ACCESO_ADMIN a cantina o huerta solo producía 403 en el
// panel, así que esos roles quedan sin permisos de administración.
export const PERMISOS_POR_ROL = {
  [ROLES.ADMIN]: Object.values(PERMISOS),
  [ROLES.CANTINA]: [],
  [ROLES.HUERTA]: [],
  [ROLES.USUARIO]: [],
};

export function permisosDeRol(rol) {
  const permisos = PERMISOS_POR_ROL[rol];

  if (permisos === undefined || permisos === null) {
    return PERMISOS_POR_ROL[ROLES.USUARIO];
  }

  return permisos;
}

export function destinoInicial(hasPermission) {
  if (hasPermission(PERMISOS.VER_USUARIOS)) {
    return "/admin/usuarios";
  }
  if (hasPermission(PERMISOS.EDITAR_MENU)) {
    return "/admin/menu";
  }
  if (hasPermission(PERMISOS.EDITAR_HUERTA)) {
    return "/admin/huerta";
  }
  return "/";
}
