import { useCallback } from "react";
import { guardarMotivoSesion, SESSION_REASON_VENCIDA } from "../api/client";
import { useInactividad } from "./useInactividad";
import { useRenovacionToken } from "./useRenovacionToken";
import { useSincronizarPestanas } from "./useSincronizarPestanas";

// Hook principal de sesión: AuthProvider lo usa y este coordina los hooks especializados.
// Estos se encargan de la inactividad, la renovación del token y la sincronización entre pestañas.
export function useSesion({
  user, // es el payload decodificado del JWT, o null si no hay sesión
  setUser, // actualiza el payload decodificado del JWT
  expirarSesion, // cierra la sesión y muestra el aviso de vencida
  cerrarSesion, // cierra la sesión sin mostrar el aviso de vencida
  setSessionExpired, // actualiza el estado de "sesión vencida" para mostrar u ocultar el aviso
}) {

  // Acción común al vencer la sesión por inactividad o al fallar la extensión.
  // se activa cuando:
  // - la API rechaza la sesión (401)
  // - el usuario no responde al aviso de inactividad
  const cerrarYVolverAlInicio = useCallback(() => {
    guardarMotivoSesion(SESSION_REASON_VENCIDA);
    expirarSesion();
    window.location.replace("/");
  }, [expirarSesion]);

  const {
    mostrarAviso,
    segundosRestantes,
    marcarActividad,
    sincronizarActividadDesdeOtraPestana,
    marcarSesionIniciadaDesdeOtraPestana,
  } = useInactividad({ user, cerrarYVolverAlInicio });

  const renovarToken = useRenovacionToken({ user });

  useSincronizarPestanas({
    setUser,
    cerrarSesion,
    setSessionExpired,
    sincronizarActividad: sincronizarActividadDesdeOtraPestana,
    marcarSesionIniciada: marcarSesionIniciadaDesdeOtraPestana,
  });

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
