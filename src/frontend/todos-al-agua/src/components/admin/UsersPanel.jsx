import { useCallback, useEffect, useState } from "react";
import { apiUsers } from "../../api/servicios";
import { LOGIN_EVENT } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";
import {
  ETIQUETAS_PERMISO,
  PERMISOS,
  ROLES,
  permisosDeRol,
} from "../../auth/permissions";
import ConfirmDialog from "./ConfirmDialog";

const ROLES_DISPONIBLES = [
  ROLES.ADMIN,
  ROLES.CANTINA,
  ROLES.HUERTA,
  ROLES.USUARIO,
];
const POR_PAGINA = 5;

function primerValor(primero, segundo) {
  if (primero !== null && primero !== undefined) {
    return primero;
  }
  return segundo;
}

function textoSeguro(valor) {
  if (valor === null || valor === undefined) {
    return "";
  }
  return String(valor);
}

function correoDe(valor) {
  if (valor === null || valor === undefined) {
    return "";
  }
  if (valor.email === null || valor.email === undefined) {
    return "";
  }
  return textoSeguro(valor.email).toLowerCase();
}

function esMismoUsuario(a, b) {
  const correoA = correoDe(a);
  const correoB = correoDe(b);
  if (correoA === "" || correoB === "") {
    return false;
  }
  return correoA === correoB;
}

// Un solo componente para las dos vistas: con variant="tabla" devuelve un <tr>
// y con variant="tarjeta" un <article>. Así no se duplica la lógica de permisos.
function UserRow({ usuario, esActual, variant, onRoleChange, onDelete }) {
  const permisos = permisosDeRol(usuario.rol);

  let claseRol = "admin-badge";
  if (usuario.rol === ROLES.ADMIN) {
    claseRol = "admin-badge admin-badge--admin";
  }

  const itemsPermiso = [];
  if (permisos.length) {
    for (const permission of permisos) {
      let etiqueta = ETIQUETAS_PERMISO[permission];
      if (etiqueta === null || etiqueta === undefined) {
        etiqueta = permission;
      }
      itemsPermiso.push(<li key={permission}>{etiqueta}</li>);
    }
  } else {
    itemsPermiso.push(<li>Sin permisos de panel</li>);
  }
  const listaPermisos = <ul className="admin-permissions">{itemsPermiso}</ul>;

  let insigniaTabla = null;
  let insigniaTarjeta = null;
  if (esActual) {
    insigniaTabla = (
      <span className="admin-badge" style={{ marginLeft: 8 }}>
        Vos
      </span>
    );
    insigniaTarjeta = (
      <span className="admin-badge admin-user-card-vos">Vos</span>
    );
  }

  let rolProtegido = null;
  let selectorRol = null;
  let botonBorrar = null;
  let accionesTabla = null;
  if (usuario.rol === ROLES.ADMIN) {
    rolProtegido = <span className="admin-badge">Rol protegido</span>;
  } else {
    selectorRol = (
      <select
        className="admin-select"
        aria-label={"Rol de " + usuario.nombre}
        value={usuario.rol}
        onChange={(event) => onRoleChange(usuario.id, event.target.value)}
      >
        {ROLES_DISPONIBLES.map((rol) => (
          <option key={rol} value={rol}>
            {rol}
          </option>
        ))}
      </select>
    );
    botonBorrar = (
      <button
        className="admin-icon-btn"
        type="button"
        title={"Eliminar " + usuario.nombre}
        aria-label={"Eliminar " + usuario.nombre}
        onClick={() => onDelete(usuario.id)}
      >
        ×
      </button>
    );
    accionesTabla = (
      <div className="admin-row-actions">
        {selectorRol}
        {botonBorrar}
      </div>
    );
  }

  if (variant === "tarjeta") {
    return (
      <article className="admin-user-card">
        <div className="admin-user-card-head">
          <div>
            <strong>{usuario.nombre}</strong>
            {insigniaTarjeta}
          </div>
          <span className={claseRol}>{usuario.rol}</span>
        </div>

        <p className="admin-user-card-email">{usuario.email}</p>

        {listaPermisos}

        <div className="admin-row-actions">
          <label className="admin-user-card-role">
            <span className="admin-field-label">Cambiar rol</span>
            {rolProtegido}
            {selectorRol}
          </label>
          {botonBorrar}
        </div>
      </article>
    );
  }

  return (
    <tr>
      <td>
        {usuario.nombre}
        {insigniaTabla}
      </td>
      <td>{usuario.email}</td>
      <td>
        <span className={claseRol}>{usuario.rol}</span>
      </td>
      <td>{listaPermisos}</td>
      <td>
        {rolProtegido}
        {accionesTabla}
      </td>
    </tr>
  );
}

export default function UsersPanel() {
  // La lista de usuarios se trae sola al abrir el panel.
  const [users, setUsers] = useState([]);
  useEffect(() => {
    function cargar() {
      apiUsers
        .getAll()
        .then((data) => {
          if (Array.isArray(data)) {
            const cargados = [];
            for (const u of data) {
              let rol = u.rol;
              if (rol === null || rol === undefined) {
                rol = "usuario";
              }
              cargados.push({
                id: u.id,
                nombre: primerValor(primerValor(u.name, u.nombre), u.email),
                email: u.email,
                rol: rol,
              });
            }
            setUsers(cargados);
          }
        })
        .catch((cause) => {
          console.warn("No se pudo cargar la lista de usuarios.", cause);
        });
    }

    cargar();
    window.addEventListener(LOGIN_EVENT, cargar);
    return () => window.removeEventListener(LOGIN_EVENT, cargar);
  }, []);

  // La ruta /admin/usuarios exige VER_USUARIOS: sólo el admin llega acá,
  // así que siempre puede cambiar roles. No hace falta la rama sin permiso.
  const { user, logout } = useAuth();
  const [error, setError] = useState("");
  const [confirmacion, setConfirmacion] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [orden, setOrden] = useState({ campo: null, direccion: "asc" });

  const cancelarConfirmacion = useCallback(() => setConfirmacion(null), []);

  function mensajeDeError(cause, porDefecto) {
    if (cause !== null && cause !== undefined && cause.message) {
      return cause.message;
    }
    return porDefecto;
  }

  async function aplicarCambioRol(id, nextRol) {
    setError("");
    const target = users.find((current) => current.id === id);

    try {
      await apiUsers.update(id, { rol: nextRol });
      setUsers((all) =>
        all.map((u) => {
          if (u.id === id) {
            return { ...u, rol: nextRol };
          }
          return u;
        }),
      );
    } catch (cause) {
      setError(mensajeDeError(cause, "No se pudo cambiar el rol."));
      return;
    }

    const cambiaMiRol = esMismoUsuario(target, user);
    if (
      cambiaMiRol &&
      !permisosDeRol(nextRol).includes(PERMISOS.ACCESO_ADMIN)
    ) {
      logout();
    }
  }

  function handleRoleChange(id, nextRol) {
    const target = users.find((current) => current.id === id);

    // Entregar el rol más alto siempre requiere confirmación explícita.
    if (
      nextRol === ROLES.ADMIN &&
      target !== null &&
      target !== undefined &&
      target.rol !== ROLES.ADMIN
    ) {
      setConfirmacion({
        tipo: "admin",
        id: id,
        nextRol: nextRol,
        nombre: target.nombre,
        email: target.email,
      });
      return;
    }

    aplicarCambioRol(id, nextRol);
  }

  function handleDelete(id) {
    const target = users.find((current) => current.id === id);
    if (target === null || target === undefined || target.rol === ROLES.ADMIN) {
      return;
    }

    setConfirmacion({
      tipo: "eliminar",
      id: id,
      nombre: target.nombre,
      email: target.email,
    });
  }

  async function eliminarUsuario(id) {
    setError("");
    try {
      await apiUsers.remove(id);
      setUsers((all) => all.filter((u) => u.id !== id));
    } catch (cause) {
      setError(mensajeDeError(cause, "No se pudo eliminar el usuario."));
    }
  }

  function confirmarAccion() {
    if (!confirmacion) {
      return;
    }

    if (confirmacion.tipo === "admin") {
      aplicarCambioRol(confirmacion.id, confirmacion.nextRol);
    } else {
      eliminarUsuario(confirmacion.id);
    }
    setConfirmacion(null);
  }

  let tituloConfirmacion = "¿Eliminar este usuario?";
  let mensajeConfirmacion = "";
  let textoConfirmacion = "Sí, eliminar usuario";
  if (confirmacion !== null && confirmacion.tipo === "admin") {
    tituloConfirmacion = "¿Dar rol de administrador?";
    mensajeConfirmacion =
      "Estás por dar el rol más alto a " +
      confirmacion.nombre +
      " (" +
      confirmacion.email +
      "). Podrá ver y modificar usuarios, menú y huerta.";
    textoConfirmacion = "Sí, dar rol de administrador";
  } else if (confirmacion !== null && confirmacion.tipo === "eliminar") {
    mensajeConfirmacion =
      "Se va a eliminar la cuenta de " +
      confirmacion.nombre +
      " (" +
      confirmacion.email +
      "). Esta acción no se puede deshacer.";
  }

  const filtro = busqueda.trim().toLowerCase();
  let usuariosFiltrados = users;
  if (filtro) {
    usuariosFiltrados = users.filter((u) => {
      const texto = textoSeguro(u.nombre) + " " + textoSeguro(u.email);
      return texto.toLowerCase().includes(filtro);
    });
  }

  let usuariosOrdenados = usuariosFiltrados;
  if (orden.campo) {
    usuariosOrdenados = [...usuariosFiltrados].sort((a, b) => {
      const va = textoSeguro(a[orden.campo]).toLowerCase();
      const vb = textoSeguro(b[orden.campo]).toLowerCase();
      const comparison = va.localeCompare(vb, "es", { sensitivity: "base" });
      let factor = 1;
      if (orden.direccion === "desc") {
        factor = -1;
      }
      return comparison * factor;
    });
  }

  const totalPaginas = Math.max(
    1,
    Math.ceil(usuariosOrdenados.length / POR_PAGINA),
  );
  const paginaActual = Math.min(pagina, totalPaginas);
  const usuariosVisibles = usuariosOrdenados.slice(
    (paginaActual - 1) * POR_PAGINA,
    paginaActual * POR_PAGINA,
  );

  function cambiarBusqueda(event) {
    setBusqueda(event.target.value);
    setPagina(1);
  }

  function cambiarOrden(campo) {
    setOrden((current) => {
      let direccion = "asc";
      if (current.campo === campo && current.direccion === "asc") {
        direccion = "desc";
      }
      return { campo: campo, direccion: direccion };
    });
    setPagina(1);
  }

  function flechaOrden(campo) {
    if (orden.campo !== campo) {
      return "↕";
    }
    if (orden.direccion === "asc") {
      return "▲";
    }
    return "▼";
  }

  function ariaOrden(campo) {
    if (orden.campo !== campo) {
      return "none";
    }
    if (orden.direccion === "asc") {
      return "ascending";
    }
    return "descending";
  }

  function claseFlecha(campo) {
    if (orden.campo === campo) {
      return "admin-sort-arrow is-active";
    }
    return "admin-sort-arrow";
  }

  function encabezadoOrden(campo, etiqueta) {
    return (
      <th aria-sort={ariaOrden(campo)}>
        <button
          className="admin-sort-btn"
          type="button"
          onClick={() => cambiarOrden(campo)}
        >
          {etiqueta}
          <span className={claseFlecha(campo)} aria-hidden="true">
            {flechaOrden(campo)}
          </span>
        </button>
      </th>
    );
  }

  let avisoError = null;
  if (error) {
    avisoError = (
      <p
        className="admin-panel-copy"
        role="alert"
        style={{ color: "var(--color-danger)", fontWeight: 600 }}
      >
        {error}
      </p>
    );
  }

  let textoConteo = "usuarios";
  if (usuariosFiltrados.length === 1) {
    textoConteo = "usuario";
  }

  let notaSinUsuarios = null;
  if (usuariosFiltrados.length === 0) {
    notaSinUsuarios = (
      <p className="admin-note">
        No se encontraron usuarios con “{busqueda}”.
      </p>
    );
  }

  let paginacion = null;
  if (totalPaginas > 1) {
    paginacion = (
      <div className="admin-pagination">
        <button
          className="btn"
          type="button"
          onClick={() => setPagina(paginaActual - 1)}
          disabled={paginaActual === 1}
        >
          Anterior
        </button>
        <span role="status">
          Página {paginaActual} de {totalPaginas}
        </span>
        <button
          className="btn"
          type="button"
          onClick={() => setPagina(paginaActual + 1)}
          disabled={paginaActual === totalPaginas}
        >
          Siguiente
        </button>
      </div>
    );
  }

  return (
    <section>
      <h2 className="admin-panel-title">Usuarios y permisos</h2>
      <p className="admin-panel-copy">
        Cada rol define a qué secciones puede acceder dentro del panel.
      </p>

      {avisoError}

      <div className="admin-users-toolbar">
        <input
          className="admin-input admin-user-search"
          type="search"
          placeholder="Buscar por nombre o email"
          aria-label="Buscar usuarios por nombre o email"
          value={busqueda}
          onChange={cambiarBusqueda}
        />
        <span className="admin-users-count" role="status">
          {usuariosFiltrados.length} {textoConteo}
        </span>
      </div>

      <div className="admin-table-wrap admin-table-desktop">
        <table className="admin-table">
          <thead>
            <tr>
              {encabezadoOrden("nombre", "Nombre")}
              {encabezadoOrden("email", "Email")}
              <th>Rol</th>
              <th>Permisos</th>
              <th>Cambiar rol</th>
            </tr>
          </thead>
          <tbody>
            {usuariosVisibles.map((current, index) => {
              let clave = current.id;
              if (clave === null || clave === undefined) {
                clave = "usuario-" + index;
              }

              return (
                <UserRow
                  key={clave}
                  usuario={current}
                  esActual={esMismoUsuario(current, user)}
                  variant="tabla"
                  onRoleChange={handleRoleChange}
                  onDelete={handleDelete}
                />
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="admin-user-cards">
        {usuariosVisibles.map((current, index) => {
          let clave = current.id;
          if (clave === null || clave === undefined) {
            clave = "usuario-" + index;
          }

          return (
            <UserRow
              key={clave}
              usuario={current}
              esActual={esMismoUsuario(current, user)}
              variant="tarjeta"
              onRoleChange={handleRoleChange}
              onDelete={handleDelete}
            />
          );
        })}
      </div>

      {notaSinUsuarios}
      {paginacion}

      <p className="admin-note">
        Los roles de administrador están protegidos: no se pueden modificar
        desde el panel.
      </p>

      <ConfirmDialog
        abierto={Boolean(confirmacion)}
        titulo={tituloConfirmacion}
        mensaje={mensajeConfirmacion}
        confirmarTexto={textoConfirmacion}
        onConfirmar={confirmarAccion}
        onCancelar={cancelarConfirmacion}
      />
    </section>
  );
}
