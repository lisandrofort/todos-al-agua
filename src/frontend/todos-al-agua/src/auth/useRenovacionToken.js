// renueva el JWT. Su función llama a refreshToken() en client.js. Además, cada cinco segundos revisa cuánto le queda al token y, si quedan menos de cinco minutos, intenta renovarlo.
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

    // bucle que se ejecuta cada 5 segundos para comprobar si el token está a punto de expirar y renovarlo si es necesario.
    const id = setInterval(async () => {
      // Date.now() devuelve el tiempo en ms de 13 digitos
      const tiempoRestante = user.exp * 1000 - Date.now(); // calcula el tiempo restante en ms hasta la expiración del token
      if (tiempoRestante < RENOVAR_MS) { //  si el tiempo restante es menor a RENOVAR_MS (5 min), renueva el token.
        try {
          await renovarToken();
        } catch {
          // si falla, el cronómetro de inactividad sigue rigiendo
        }
      }
    }, 5000);

    return () => clearInterval(id); // cancelamos su repeticion periodica al desmontar el componente o al cambiar el usuario y liberamos la memoria.
  }, [user, renovarToken]);

  return renovarToken;
}
