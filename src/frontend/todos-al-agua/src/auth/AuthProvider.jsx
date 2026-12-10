/**
 * Rol: Proveedor global que mantiene y comparte el estado de autenticación.
 * De qué se encarga:
 * - Guardar el token y el motivo de cierre en localStorage y sessionStorage.
 * - Recuperar el usuario desde el token y mantenerlo en el estado de la aplicación.
 * - Iniciar y cerrar sesión, y registrar si venció para mostrar el aviso correspondiente.
 * - Compartir el usuario, los permisos, los avisos y las acciones con los componentes hijos.
 * Qué NO hace:
 * - No implementa el cronómetro, la renovación ni la sincronización entre pestañas; coordina
 *   esas tareas mediante useSesion y los hooks especializados.
 * - No implementa las peticiones HTTP; usa los servicios de api/servicios.js.
 * Entradas (Recibe):
 * - children, los componentes de la aplicación que main.jsx monta dentro del proveedor.
 * - Consume también los servicios de autenticación y almacenamiento, además de useSesion.
 * Salidas (Entrega):
 * - AuthContext con el usuario, el estado de autenticación, permisos y acciones como login y logout;
 *   los componentes hijos lo consumen mediante useAuth.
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
      window.dispatchEvent(new Event(LOGIN_EVENT));
    } finally {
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
      user,
      login,
      logout: cerrarSesion,
      loading,
      sessionExpired,
      isAuthenticated: Boolean(user),
      hasPermission,
      showSessionWarning: mostrarAviso,
      segundosRestantes,
      extendSession,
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
