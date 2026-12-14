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

// useSesion usa este hook para medir la inactividad y mostrar el aviso.
// Recibe las referencias del contador para que también pueda actualizarlas al cambiar el token.
export function useInactividad({
  user,
  cerrarYVolverAlInicio,
  ultimaActividadRef,
  sesionIniciadaRef,
}) {
  const ultimoGuardado = useRef(0);
  const [mostrarAviso, setMostrarAviso] = useState(false);
  const [segundosRestantes, setSegundosRestantes] = useState(0);

  // detecta actividad del usuario y la marca para reiniciar el contador de inactividad al valor actual, que puede ser 0 o el tiempo de la última actividad.
  const marcarActividad = useCallback(
    (evento) => {
      // Ignora los eventos del aviso para que no desaparezca antes del click.
      if (esDelDialogo(evento)) {
        return;
      }

      const ahora = Date.now();
      ultimaActividadRef.current = ahora;
      setMostrarAviso(false);
      setSegundosRestantes(0);
      // Escribir en localStorage dispara el evento "storage" en las otras pestañas.
      if (ahora - ultimoGuardado.current > 1000) {
        ultimoGuardado.current = ahora;
        localStorage.setItem(ACTIVIDAD_KEY, String(ahora));
      }
    },
    [ultimaActividadRef],
  );

  // Sincroniza la actividad entre pestañas: si otra pestaña detecta actividad, reinicia el contador de inactividad en esta pestaña.
  useEffect(() => {
    function alCambiarActividad(evento) {
      if (evento.key === ACTIVIDAD_KEY && evento.newValue) {
        // ACTIVIDAD_KEY es la clave que usamos para sincronizar la actividad entre pestañas y almacena un valor numérico (timestamp) de la última actividad del usuario.
        ultimaActividadRef.current = Number(evento.newValue);
        setMostrarAviso(false);
      }
    }

    window.addEventListener("storage", alCambiarActividad);
    return () => window.removeEventListener("storage", alCambiarActividad);
  }, [ultimaActividadRef]);

  // Inicializa el contador de inactividad al cargar la página, si hay sesión iniciada.
  useEffect(() => {
    if (!user) {
      sesionIniciadaRef.current = false;
      return;
    }
    if (sesionIniciadaRef.current) {
      return;
    }
    ultimaActividadRef.current = Date.now();
    sesionIniciadaRef.current = true;
  }, [user, sesionIniciadaRef, ultimaActividadRef]);

  // añade los listeners de actividad del usuario (click, scroll, teclado) para reiniciar el contador de inactividad.
  // Si no hay sesión iniciada, no hace nada.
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

  // funcion que se ejecuta cada segundo (1000ms) para comprobar si ha pasado el tiempo de inactividad y mostrar el aviso o cerrar la sesión.
  useEffect(() => {
    if (!user) {
      return undefined;
    }

    const id = setInterval(() => {
      const tiempoInactivo = Date.now() - ultimaActividadRef.current;

      if (tiempoInactivo >= CIERRE_MS) {
        // si es mayor al tiempo de cierre, cierra la sesión y vuelve al inicio
        cerrarYVolverAlInicio();
      } else if (tiempoInactivo >= AVISO_MS) {
        // si es mayor al tiempo de aviso, muestra el aviso y calcula los segundos restantes para cerrar la sesión
        setMostrarAviso(true);
        setSegundosRestantes(
          // Math.ceil para redondear hacia arriba y Math.max para que no sea negativo si el tiempoInactivo es mayor al CIERRE_MS.
          Math.max(0, Math.ceil((CIERRE_MS - tiempoInactivo) / 1000)),
        );
      }
    }, 1000);

    return () => clearInterval(id); // limpia el intervalo al desmontar el componente o al cambiar el usuario.
  }, [user, cerrarYVolverAlInicio, ultimaActividadRef]);

  return {
    mostrarAviso,
    segundosRestantes,
    marcarActividad,
  };
}
