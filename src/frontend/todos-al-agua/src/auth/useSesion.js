/**
 * Rol: Hook coordinador de la lógica de sesión usada por AuthProvider.
 * De qué se encarga:
 * - Combinar el control de inactividad con la renovación automática del token.
 * - Sincronizar cambios del token entre pestañas.
 * - Preparar la acción para que el usuario extienda su sesión desde el aviso.
 * Qué NO hace:
 * - No dibuja el aviso ni el resto de la interfaz.
 * - No implementa el cronómetro ni la renovación automática; los delega a hooks especializados.
 * Entradas (Recibe):
 * - user y las funciones para actualizarlo, cerrar la sesión y actualizar su estado de vencimiento;
 *   AuthProvider le pasa estos valores.
 * Salidas (Entrega):
 * - mostrarAviso, segundosRestantes y extendSession; AuthProvider los publica en AuthContext
 *   para que los componentes de la interfaz puedan usarlos.
 */
import { useCallback, useEffect, useRef } from "react";
import {
  guardarMotivoSesion,
  SESSION_REASON_VENCIDA,
  TOKEN_KEY,
} from "../api/client";
import { decodificarToken } from "./token";
import { useInactividad } from "./useInactividad";
import { useRenovacionToken } from "./useRenovacionToken";

// Coordina la inactividad y la renovación; también sincroniza el token entre pestañas.
export function useSesion({
  user, // es el payload decodificado del JWT, o null si no hay sesión
  setUser, // actualiza el payload decodificado del JWT
  expirarSesion, // cierra la sesión y muestra el aviso de vencida
  cerrarSesion, // cierra la sesión sin mostrar el aviso de vencida
  setSessionExpired, // actualiza el estado de "sesión vencida" para mostrar u ocultar el aviso
}) {

  const ultimaActividadRef = useRef(0); // Guarda la hora exacta (en milisegundos, ej: Date.now()) del último clic, tecla o scroll
  const sesionIniciadaRef = useRef(false); // Bandera (true/false) para saber si el reloj de inactividad ya arrancó para esta sesión

  // Acción común al vencer la sesión por inactividad o al fallar la extensión.
  // se activa cuando:
  // - la API rechaza la sesión (401)
  // - el usuario no responde al aviso de inactividad
  const cerrarYVolverAlInicio = useCallback(() => {
    guardarMotivoSesion(SESSION_REASON_VENCIDA);
    expirarSesion();
    window.location.replace("/");
  }, [expirarSesion]);

  // Extraemos las siguientes funciones de useInactividad para exponerlas en el contexto:
  // - mostrarAviso: true si la sesión está por vencer y hay que avisar al usuario.
  // - segundosRestantes: segundos que faltan para que la sesión venza.
  // - marcarActividad: reinicia el reloj de inactividad (se llama al hacer clic, scroll o tecla).
  const { mostrarAviso, segundosRestantes, marcarActividad } = useInactividad({
    user,
    cerrarYVolverAlInicio,
    ultimaActividadRef,
    sesionIniciadaRef,
  });

  const renovarToken = useRenovacionToken({ user });

  // Sincroniza el inicio, renovación y cierre de sesión desde otras pestañas.
  useEffect(() => {
    function alCambiarToken(evento) {
      if (evento.key !== TOKEN_KEY) {
        return;
      }

      const payload = decodificarToken(evento.newValue);
      if (payload) {
        ultimaActividadRef.current = Date.now();
        sesionIniciadaRef.current = true;
        setUser(payload);
        setSessionExpired(false);
      } else {
        cerrarSesion();
      }
    }

    window.addEventListener("storage", alCambiarToken);
    return () => window.removeEventListener("storage", alCambiarToken);
  }, [setUser, cerrarSesion, setSessionExpired]);

  const extendSession = useCallback(async () => {
    try {
      await renovarToken();
      marcarActividad();
    } catch {
      cerrarYVolverAlInicio();
    }
  }, [renovarToken, marcarActividad, cerrarYVolverAlInicio]);

  return { mostrarAviso, segundosRestantes, extendSession };
}
