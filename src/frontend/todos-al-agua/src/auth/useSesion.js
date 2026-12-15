// coordina la sesión. Recibe user y las funciones para actualizarlo o cerrar la sesión. También conecta useInactividad, que detecta inactividad y controla el aviso previo al cierre, y obtiene renovarToken de useRenovacionToken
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
  const ultimaActividadRef = useRef(0); // tiempo ms última actividad del usuario, para avisar y cerrar por inactividad
  const sesionIniciadaRef = useRef(false); // true si la sesión está iniciada, false si no hay sesión o ya se cerró

  // Acción común al vencer la sesión por inactividad o al fallar la extensión.
  // se activa cuando:
  // - la API rechaza la sesión (401)
  // - el usuario no responde al aviso de inactividad
  const cerrarYVolverAlInicio = useCallback(() => {
    guardarMotivoSesion(SESSION_REASON_VENCIDA);
    expirarSesion();
    window.location.replace("/");
  }, [expirarSesion]);

  const { mostrarAviso, segundosRestantes, marcarActividad } = useInactividad({
    user,
    cerrarYVolverAlInicio,
    ultimaActividadRef,
    sesionIniciadaRef,
  });

  // funcion asíncrona que renueva el token y actualiza el payload decodificado del JWT.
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
