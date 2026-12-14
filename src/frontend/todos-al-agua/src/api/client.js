// Base de la API: prepara peticiones, gestiona tokens y guarda datos de sesión.
// Los servicios y endpoints concretos están definidos en servicios.js.

// URL del backend (producción o local).
let BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// Las rutas empiezan con "/": sacamos la barra final para no duplicarla.
if (BASE_URL.endsWith("/")) {
  BASE_URL = BASE_URL.slice(0, -1);
}

// Clave de localStorage donde se guarda el token de sesión.
export const TOKEN_KEY = "todos-al-agua.token";
// Clave de localStorage donde se guarda la última actividad.
export const ACTIVIDAD_KEY = "todos-al-agua.last-activity";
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
      await refreshToken();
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

// Un solo refresh en vuelo: varias peticiones comparten la misma renovación.
let renovacionEnCurso = null; // los valores pueden ser null (no hay refresh en curso) o una promesa (refresh en curso).
const callbacksAlRenovar = []; // lista de funciones que se llaman cuando se renueva el token, para actualizar el payload decodificado del JWT en AuthProvider.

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

// Renueva el token con una sola petición compartida entre todos los llamados.
export function refreshToken() {
  if (renovacionEnCurso !== null) {
    return renovacionEnCurso;
  }

  // reintentar=false evita un bucle; notificar=false evita el doble cierre.
  renovacionEnCurso = request(
    "/users/refresh", // endpoint de renovación del JWT
    "POST", // método HTTP
    null, // datos (body) de la petición
    true, // necesitaToken: true porque el refresh requiere el JWT actual
    false, // reintentar: false porque no queremos reintentar el refresh
    false, // notificar: false porque el 401 original ya avisa una vez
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
}
