import { useCallback, useEffect } from "react";
import { refreshToken } from "../api/client";
import { decodificarToken } from "./token";

// Renueva automáticamente el JWT y entrega renovarToken para la acción manual.
const RENOVAR_MS = 300 * 1000; // renovar el JWT cuando queden menos de 5 min

export function useRenovacionToken({ user }) {
  const renovarToken = useCallback(async () => {
    const { token } = await refreshToken();
    const payload = decodificarToken(token);
    if (payload === null || payload === undefined) {
      throw new Error("El token renovado no es válido");
    }
  }, []);

  useEffect(() => {
    if (!user || typeof user.exp !== "number") {
      return undefined;
    }

    const id = setInterval(async () => {
      const tiempoRestante = user.exp * 1000 - Date.now();
      if (tiempoRestante < RENOVAR_MS) {
        try {
          await renovarToken();
        } catch {
          // si falla, el cronómetro de inactividad sigue rigiendo
        }
      }
    }, 5000);

    return () => clearInterval(id);
  }, [user, renovarToken]);

  return renovarToken;
}
