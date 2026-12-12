/**
 * De qué se encarga AuthProvider:
 * - Guardar el token y el motivo de cierre en localStorage y sessionStorage.
 * - Recuperar el usuario desde el token y mantenerlo en el estado de la aplicación.
 * - Iniciar y cerrar sesión, y registrar si venció para mostrar el aviso correspondiente.
 * - Compartir el usuario, los permisos, los avisos y las acciones con los componentes hijos.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import { permisosDeRol } from "./permissions";
import { useSesion } from "./useSesion";
import { decodificarToken } from "./token";
import { apiAuth } from "../api/servicios";
import {
  ACTIVIDAD_KEY,
  getToken,
  setToken,
  registrarAlRenovar,
  guardarMotivoSesion,
  borrarMotivoSesion,
  leerMotivoSesion,
  SESSION_REASON_VENCIDA,
  LOGIN_EVENT,
  SESSION_EXPIRED_EVENT,
} from "../api/client";

// Lee el token guardado y devuelve el payload, o null si venció/no es válido.
function leerUsuario() {
  const token = getToken();
  const payload = decodificarToken(token);

  if (payload === null || payload === undefined) {
    // Un token vencido guardado no sirve: lo descartamos al arrancar.
    setToken(null);
    return null;
  }

  return payload;
}

// El aviso de "sesión vencida" se guardó antes de recargar la página.
// retorna true si hay sesión vencida, false si no hay aviso o ya se consumió.
function leerSessionExpired() {
  const motivo = leerMotivoSesion();

  if (motivo === SESSION_REASON_VENCIDA) {
    return true;
  }

  return false;
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(leerUsuario);
  const [loading, setLoading] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(leerSessionExpired);

  // El motivo ya se consumió: lo borramos para no volver a mostrarlo.
  useEffect(() => {
    borrarMotivoSesion();
  }, []);

  // La llaman los controles "Cerrar sesión" de la interfaz; no muestra el aviso de vencimiento.
  const cerrarSesion = useCallback(() => {
    setToken(null);
    setUser(null);
    setSessionExpired(false);
    borrarMotivoSesion();
    localStorage.removeItem(ACTIVIDAD_KEY);
  }, []);

  // No la activa un botón: se llama por inactividad o cuando la API rechaza la sesión (401).
  const expirarSesion = useCallback(() => {
    setToken(null);
    setUser(null);
    guardarMotivoSesion(SESSION_REASON_VENCIDA);
    setSessionExpired(true);
    localStorage.removeItem(ACTIVIDAD_KEY);
  }, []);

  // Extraemos las siguientes funciones de useSesion para exponerlas en el contexto:
  // - mostrarAviso: true si la sesión está por vencer y hay que avisar al usuario.
  // - segundosRestantes: segundos que faltan para que la sesión venza.
  // - extendSession: renueva el token y reinicia el reloj de inactividad.
  const { mostrarAviso, segundosRestantes, extendSession } = useSesion({
    user,
    setUser,
    expirarSesion,
    cerrarSesion,
    setSessionExpired,
  });

  // El refresh puede venir de otra petición: actualizamos el usuario con el
  // payload del token nuevo, sin depender de quién haya iniciado el refresh.
  useEffect(() => {
    return registrarAlRenovar((token) => {
      const payload = decodificarToken(token);
      if (payload !== null && payload !== undefined) {
        setUser(payload);
      }
    });
  }, []);

  // Se activa al enviar el formulario de login: con "Ingresar" o la tecla Enter.
  const login = useCallback(async ({ email, password }) => {
    setLoading(true);
    try {
      const { token } = await apiAuth.login(email, password);
      setToken(token);
      setUser(leerUsuario());
      setSessionExpired(false);
      borrarMotivoSesion();
      localStorage.setItem(ACTIVIDAD_KEY, String(Date.now()));
      window.dispatchEvent(new Event(LOGIN_EVENT)); // avisa a UsersPanel en esta pestaña para que actualice la lista.
    } finally { // Se ejecuta incluso si falla la petición.
      setLoading(false);
    }
  }, []);

  // Cualquier petición con un JWT rechazado cierra la sesión y avisa.
  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, expirarSesion);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expirarSesion);
  }, [expirarSesion]);

  const hasPermission = useCallback(
    (permiso) => {
      if (!user) {
        return false;
      }

      const permisos = permisosDeRol(user.rol);

      for (const item of permisos) {
        if (item === permiso) {
          return true;
        }
      }

      return false;
    },
    [user],
  );

  const value = useMemo(
    () => ({
      user, // datos del usuario conectado
      login, // función para iniciar sesión
      logout: cerrarSesion, // función para cerrar sesión manualmente
      loading, // indica si se está procesando el inicio de sesión
      sessionExpired, // indica si la sesión venció
      isAuthenticated: Boolean(user), // indica si hay un usuario conectado
      hasPermission, // comprueba si el usuario tiene un permiso
      showSessionWarning: mostrarAviso, // indica si se muestra el aviso de inactividad
      segundosRestantes, // tiempo que falta para cerrar la sesión por inactividad
      extendSession, // renueva la sesión desde el aviso
    }),
    [
      user,
      login,
      cerrarSesion,
      loading,
      sessionExpired,
      hasPermission,
      mostrarAviso,
      segundosRestantes,
      extendSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
