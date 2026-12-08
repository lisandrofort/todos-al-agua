import { useCallback, useEffect, useRef, useState } from "react";
import { ACTIVIDAD_KEY } from "../api/client";

const AVISO_MS = 500 * 1000; // avisar a los ~8 minutos de inactividad
const CIERRE_MS = 600 * 1000; // cerrar a los 10 minutos de inactividad

function esDelDialogo(evento) {
  if (evento === null || evento === undefined) {
    return false;
  }
  if (evento.target === null || evento.target === undefined) {
    return false;
  }
  if (typeof evento.target.closest !== "function") {
    return false;
  }
  return evento.target.closest(".session-warning") !== null;
}

// useSesion usa este hook para medir la inactividad, mostrar el aviso y pedir el cierre al vencer.
// Le devuelve a useSesion el estado del aviso y callbacks para sincronizar otras pestañas.
export function useInactividad({ user, cerrarYVolverAlInicio }) {
  const ultimaActividad = useRef(0);
  const ultimoGuardado = useRef(0);
  const sesionIniciada = useRef(false);
  const [mostrarAviso, setMostrarAviso] = useState(false);
  const [segundosRestantes, setSegundosRestantes] = useState(0);

  const marcarActividad = useCallback((evento) => {
    // Ignora los eventos del aviso para que no desaparezca antes del clic.
    if (esDelDialogo(evento)) {
      return;
    }

    const ahora = Date.now();
    ultimaActividad.current = ahora;
    setMostrarAviso(false);
    setSegundosRestantes(0);
    // Escribir en localStorage dispara el evento "storage" en las otras pestañas.
    if (ahora - ultimoGuardado.current > 1000) {
      ultimoGuardado.current = ahora;
      localStorage.setItem(ACTIVIDAD_KEY, String(ahora));
    }
  }, []);

  const sincronizarActividadDesdeOtraPestana = useCallback((actividad) => {
    ultimaActividad.current = Number(actividad);
    setMostrarAviso(false);
  }, []);

  const marcarSesionIniciadaDesdeOtraPestana = useCallback(() => {
    ultimaActividad.current = Date.now();
    sesionIniciada.current = true;
  }, []);

  useEffect(() => {
    if (!user) {
      sesionIniciada.current = false;
      return;
    }
    if (sesionIniciada.current) {
      return;
    }
    ultimaActividad.current = Date.now();
    sesionIniciada.current = true;
  }, [user]);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    window.addEventListener("pointerdown", marcarActividad);
    window.addEventListener("keydown", marcarActividad);
    window.addEventListener("scroll", marcarActividad);

    return () => {
      window.removeEventListener("pointerdown", marcarActividad);
      window.removeEventListener("keydown", marcarActividad);
      window.removeEventListener("scroll", marcarActividad);
    };
  }, [user, marcarActividad]);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    const id = setInterval(() => {
      const tiempoInactivo = Date.now() - ultimaActividad.current;

      if (tiempoInactivo >= CIERRE_MS) {
        cerrarYVolverAlInicio();
      } else if (tiempoInactivo >= AVISO_MS) {
        setMostrarAviso(true);
        setSegundosRestantes(
          Math.max(0, Math.ceil((CIERRE_MS - tiempoInactivo) / 1000)),
        );
      }
    }, 1000);

    return () => clearInterval(id);
  }, [user, cerrarYVolverAlInicio]);

  return {
    mostrarAviso,
    segundosRestantes,
    marcarActividad,
    sincronizarActividadDesdeOtraPestana,
    marcarSesionIniciadaDesdeOtraPestana,
  };
}
