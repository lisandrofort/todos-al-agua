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

// Serializa el cuerpo; solo null/undefined significan "sin datos" (0, false y "" sí se envían).
function armarCuerpo(datos) {
  if (datos === null || datos === undefined) {
    return undefined;
  }
  return JSON.stringify(datos);
}

// Prepara las cabeceras: indica JSON si hay cuerpo y agrega el JWT si la ruta lo requiere.
function armarCabeceras(necesitaToken, cuerpo) {
  const cabeceras = {}; // para almacenar las cabeceras de la petición HTTP
  if (cuerpo !== undefined) {
    cabeceras["Content-Type"] = "application/json"; // key Content-Type: value application/json
  }

  if (!necesitaToken) return cabeceras; // si no necesita token, devolvemos las cabeceras tal cual ya armadas.

  const token = getToken();
  if (!token) return cabeceras;

  cabeceras.Authorization = "Bearer " + token;
  return cabeceras;
}

// Envía la petición al backend y convierte los errores de red en un mensaje entendible.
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

// Convierte la respuesta HTTP a datos: devuelve el JSON si tuvo éxito o lanza un error si falló.
// Si el cuerpo no contiene JSON válido, usa {} para poder manejar también respuestas vacías.
// En un 401 protegido, notifica el vencimiento solo si notificar es true; el refresh lo desactiva
// para que quien inició la renovación gestione el fallo y no se duplique el aviso.
async function verificar(respuesta, necesitaToken, notificar) {
  const datos = await respuesta.json().catch(() => ({}));

  if (respuesta.ok) return datos;

  if (notificar && necesitaToken && respuesta.status === 401) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }

  if (datos.error) throw new Error(datos.error);

  throw new Error("Error " + respuesta.status);
}

// Ejecuta una petición completa y devuelve sus datos ya parseados por verificar().
// En rutas protegidas, un 401 puede provocar un refresh y un único reintento.
// reintentar evita que el propio refresh entre en un bucle; notificar controla el aviso final de 401.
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

  // Si el refresh falla, se conserva la respuesta original para que verificar() gestione su 401.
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

// Guarda la promesa del refresh actual para que las llamadas simultáneas compartan una sola petición.
let renovacionEnCurso = null;
// Funciones suscritas para enterarse del token nuevo y sincronizar el estado de autenticación.
const callbacksAlRenovar = [];

// Suscribe una función para recibir cada token renovado; devuelve otra función para cancelar la suscripción.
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

// Pide un JWT nuevo; las llamadas simultáneas comparten la promesa y no duplican el refresh.
// Al tener éxito, guarda el token y avisa a los suscriptores para que actualicen su estado.
export function refreshToken() {
  if (renovacionEnCurso !== null) {
    return renovacionEnCurso;
  }

  // No se reintenta este endpoint; el refresh tampoco emite el aviso de sesión vencida por sí mismo.
  renovacionEnCurso = request(
    "/users/refresh", // endpoint de renovación del JWT
    "POST", // método HTTP
    null, // datos (body) de la petición
    true, // necesitaToken: true porque el refresh requiere el JWT actual
    false, // reintentar: false porque no queremos reintentar el refresh
    false, // notificar: false porque el llamador gestiona el fallo del refresh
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
      // Libera el turno tanto si el refresh tuvo éxito como si falló.
      renovacionEnCurso = null;
    });

  return renovacionEnCurso;
}
