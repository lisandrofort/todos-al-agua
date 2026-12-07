import { useEffect } from "react";
import { ACTIVIDAD_KEY, TOKEN_KEY } from "../api/client";
import { decodificarToken } from "./token";

// Escucha cambios de almacenamiento hechos en otras pestañas y actualiza la sesión.
export function useSincronizarPestanas({
  setUser,
  cerrarSesion,
  setSessionExpired,
  sincronizarActividad,
  marcarSesionIniciada,
}) {
  useEffect(() => {
    function alCambiar(evento) {
      if (evento.key === ACTIVIDAD_KEY && evento.newValue) {
        sincronizarActividad(evento.newValue);
      }
      if (evento.key === TOKEN_KEY) {
        const payload = decodificarToken(evento.newValue);
        if (payload) {
          marcarSesionIniciada();
          setUser(payload);
          setSessionExpired(false);
        } else {
          cerrarSesion();
        }
      }
    }

    window.addEventListener("storage", alCambiar);
    return () => window.removeEventListener("storage", alCambiar);
  }, [
    setUser,
    cerrarSesion,
    setSessionExpired,
    sincronizarActividad,
    marcarSesionIniciada,
  ]);
}
