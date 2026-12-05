/*
 * Guía rápida: este archivo centraliza las llamadas del frontend al backend.
 *
 * CRUD del menú:
 * - Crear (POST): apiMenu.create(data)
 * - Leer (GET): apiMenu.getAll(), apiMenu.getById(id)
 * - Actualizar (PUT): apiMenu.update(id, data)
 * - Eliminar (DELETE): apiMenu.remove(id)
 *
 * Usuarios:
 * - Crear cuenta (POST): apiAuth.register(...)
 * - Leer (GET): apiUsers.getAll(), apiUsers.getById(id)
 * - Actualizar (PUT) o eliminar (DELETE): métodos de apiUsers.
 *
 * Otras acciones: iniciar sesión, comprobar email, recuperar contraseña,
 * renovar sesión y enviar el formulario de contacto.
 * No toda petición POST crea un registro; algunas ejecutan una acción.
 * Las operaciones administrativas envían el token de sesión.
 * Todas las peticiones HTTP pasan por request(), que prepara y verifica el envío.
 */

// URL del backend (producción o local).
let BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// Las rutas empiezan con "/": sacamos la barra final para no duplicarla.
if (BASE_URL.endsWith("/")) {
  BASE_URL = BASE_URL.slice(0, -1);
}

// Clave de localStorage donde se guarda el token de sesión.
export const TOKEN_KEY = "todos-al-agua.token";
// Evento para avisar que hubo un inicio de sesión.
export const LOGIN_EVENT = "todos-al-agua:login";
// Evento para avisar que una sesión protegida venció.
export const SESSION_EXPIRED_EVENT = "todos-al-agua:session-expired";
// Clave de sessionStorage donde se guarda el motivo del cierre de sesión.
export const SESSION_REASON_KEY = "todos-al-agua.session-reason";
// Valor usado en SESSION_REASON_KEY cuando la sesión venció.
export const SESSION_REASON_VENCIDA = "vencida";

// Guarda el motivo del cierre para que sobreviva a una recarga.
export function guardarMotivoSesion(motivo) {
  sessionStorage.setItem(SESSION_REASON_KEY, motivo);
}

// Devuelve el motivo guardado, o null si no hay uno.
export function leerMotivoSesion() {
  return sessionStorage.getItem(SESSION_REASON_KEY);
}

// Borra el motivo: ya se mostró, o el usuario cerró sesión manualmente.
export function borrarMotivoSesion() {
  sessionStorage.removeItem(SESSION_REASON_KEY);
}

// Devuelve el token guardado, o null.
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Guarda el token. Si no hay token, lo descarta.
export function setToken(token) {
  if (!token) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
}

// Prepara el cuerpo. Solo null/undefined significan "sin datos":
// 0, false y "" son valores válidos y deben enviarse.
function armarCuerpo(datos) {
  if (datos === null || datos === undefined) {
    return undefined;
  }
  return JSON.stringify(datos);
}

// Prepara las cabeceras. El Content-Type va solo cuando hay cuerpo.
function armarCabeceras(necesitaToken, cuerpo) {
  const cabeceras = {};
  if (cuerpo !== undefined) {
    cabeceras["Content-Type"] = "application/json";
  }

  if (!necesitaToken) return cabeceras;

  const token = getToken();
  if (!token) return cabeceras;

  cabeceras.Authorization = "Bearer " + token;
  return cabeceras;
}

// Llama al servidor. Si falla la red, da un mensaje claro.
async function llamar(ruta, metodo, cabeceras, cuerpo) {
  try {
    return await fetch(BASE_URL + ruta, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo,
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Intentá de nuevo.");
  }
}

// Lee la respuesta. Si está bien devuelve datos; si no, tira error.
// notificar=false se usa en el refresh: el 401 original ya avisa una vez.
async function verificar(respuesta, necesitaToken, notificar) {
  const datos = await respuesta.json().catch(() => ({}));

  if (respuesta.ok) return datos;

  if (notificar && necesitaToken && respuesta.status === 401) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }

  if (datos.error) throw new Error(datos.error);

  throw new Error("Error " + respuesta.status);
}

// Motor: cuatro pasos, sin condiciones adentro.
export async function request(
  ruta,
  metodo,
  datos,
  necesitaToken,
  reintentar = true,
  notificar = true,
) {
  const cuerpo = armarCuerpo(datos);
  let respuesta = await llamar(
    ruta,
    metodo,
    armarCabeceras(necesitaToken, cuerpo),
    cuerpo,
  );

  // Un 401 puede deberse a que el JWT venció durante la petición: se renueva
  // una vez y se repite. Si el refresh también falla, verificar() cierra sesión.
  if (necesitaToken && respuesta.status === 401 && reintentar && getToken()) {
    try {
      await apiAuth.refresh();
      respuesta = await llamar(
        ruta,
        metodo,
        armarCabeceras(necesitaToken, cuerpo),
        cuerpo,
      );
    } catch {
      // Se conserva la respuesta 401 original.
    }
  }

  return verificar(respuesta, necesitaToken, notificar);
}

// Deja el email sin espacios y en minúsculas.
function normalizarEmail(email) {
  return email.trim().toLowerCase();
}

// Un solo refresh en vuelo: varias peticiones comparten la misma renovación.
let renovacionEnCurso = null;
const callbacksAlRenovar = [];

// Registra quién debe enterarse del token nuevo (AuthProvider actualiza user).
// Devuelve una función para dar de baja el callback.
export function registrarAlRenovar(callback) {
  if (typeof callback !== "function") {
    return () => {};
  }

  callbacksAlRenovar.push(callback);
  return () => {
    const indice = callbacksAlRenovar.indexOf(callback);
    if (indice !== -1) {
      callbacksAlRenovar.splice(indice, 1);
    }
  };
}

// Login, registro y recuperación.
export const apiAuth = {
  // Ingresar con email y contraseña.
  login(email, password) {
    return request("/users/login", "POST", { email, password });
  },

  // Crear cuenta con el email normalizado.
  register(name, email, password) {
    const emailLimpio = normalizarEmail(email);
    return request("/users/register", "POST", {
      name,
      email: emailLimpio,
      password,
    });
  },

  // Preguntar si el email ya está registrado.
  emailExists(email) {
    const emailLimpio = normalizarEmail(email);
    const query = encodeURIComponent(emailLimpio);
    return request("/users/exists?email=" + query);
  },

  // Pedir el mail con el link de recuperación.
  forgotPassword(email) {
    return request("/users/forgot-password", "POST", {
      email: normalizarEmail(email),
    });
  },

  // Guardar la contraseña nueva con el token del mail.
  resetPassword(token, password) {
    return request("/users/reset-password", "POST", { token, password });
  },

  // Pedir un JWT nuevo sin escribir la contraseña. Sigue devolviendo { token }.
  refresh() {
    if (renovacionEnCurso !== null) {
      return renovacionEnCurso;
    }

    // reintentar=false evita un bucle; notificar=false evita el doble cierre.
    renovacionEnCurso = request(
      "/users/refresh",
      "POST",
      null,
      true,
      false,
      false,
    )
      .then((datos) => {
        const tokenNuevo = datos.token;
        setToken(tokenNuevo);
        for (const callback of callbacksAlRenovar) {
          callback(tokenNuevo);
        }
        return { token: tokenNuevo };
      })
      .finally(() => {
        renovacionEnCurso = null;
      });

    return renovacionEnCurso;
  },
};

// Formulario de contacto.
export const apiContact = {
  send: (data) => request("/contact", "POST", data),
};

// Carta: leer es público, escribir pide admin.
export const apiMenu = {
  getAll: () => request("/menu"),
  getById: (id) => request("/menu/" + encodeURIComponent(id)),
  create: (data) => request("/menu", "POST", data, true),
  update: (id, data) =>
    request("/menu/" + encodeURIComponent(id), "PUT", data, true),
  remove: (id) =>
    request("/menu/" + encodeURIComponent(id), "DELETE", null, true),
};

// Usuarios: todo pide admin.
export const apiUsers = {
  getAll: () => request("/users", "GET", null, true),
  getById: (id) =>
    request("/users/" + encodeURIComponent(id), "GET", null, true),
  update: (id, data) =>
    request("/users/" + encodeURIComponent(id), "PUT", data, true),
  remove: (id) =>
    request("/users/" + encodeURIComponent(id), "DELETE", null, true),
};
