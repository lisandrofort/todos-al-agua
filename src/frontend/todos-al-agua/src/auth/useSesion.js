import { useCallback } from "react";
import { guardarMotivoSesion, SESSION_REASON_VENCIDA } from "../api/client";
import { useInactividad } from "./useInactividad";
import { useRenovacionToken } from "./useRenovacionToken";
import { useSincronizarPestanas } from "./useSincronizarPestanas";

/*
 * Coordina la sesión:
 * 1. useInactividad controla la actividad, el aviso y el cierre por inactividad.
 * 2. useRenovacionToken renueva el JWT antes de que venza.
 * 3. useSincronizarPestanas mantiene la sesión al día entre pestañas.
 * También expone la acción que usa el botón "Seguir conectado".
 */
export function useSesion({
  user,
  setUser,
  expirarSesion,
  cerrarSesion,
  setSessionExpired,
}) {
  // Acción común al vencer la sesión por inactividad o al fallar la extensión.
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
