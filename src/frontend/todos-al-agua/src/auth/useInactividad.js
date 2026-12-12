/**
 * Rol: Hook especializado que controla la inactividad durante una sesión activa.
 * De qué se encarga:
 * - Registrar la actividad del usuario y sincronizarla con otras pestañas.
 * - Mostrar el aviso antes del cierre y actualizar su cuenta regresiva.
 * - Solicitar el cierre cuando se alcanza el límite de inactividad.
 * Qué NO hace:
 * - No inicia ni renueva el token; esa lógica está en useSesion y useRenovacionToken.
 * - No decide cómo cerrar la sesión; llama a cerrarYVolverAlInicio, que recibe de useSesion.
 * Entradas (Recibe):
 * - user y cerrarYVolverAlInicio, además de las referencias del contador y del estado de sesión;
 *   useSesion le pasa estos valores.
 * Salidas (Entrega):
 * - mostrarAviso, segundosRestantes y marcarActividad; useSesion los utiliza y comparte la acción
 *   necesaria con AuthProvider para que llegue a los componentes de la interfaz.
 */
import { useCallback, useEffect, useRef, useState } from "react";
// Clave de localStorage con la hora de la última actividad, compartida entre pestañas.
import { ACTIVIDAD_KEY } from "../api/client";

const AVISO_MS = 500 * 1000; // avisar a los ~8 minutos de inactividad
const CIERRE_MS = 600 * 1000; // cerrar a los 10 minutos de inactividad

function esDelDialogo(evento) {
  // verifica que el evento exista
  if (evento === null || evento === undefined) {
    return false;
  }
  // verifica que el evento tenga el target
  if (evento.target === null || evento.target === undefined) {
    return false;
  }
  // verifica que el eveto tenga el método closest
  if (typeof evento.target.closest !== "function") {
    return false;
  }
  // verifica que el evento haya ocurrido dentro del dialogo de aviso
  return evento.target.closest(".session-warning") !== null;
}

// useSesion usa este hook para medir la inactividad y mostrar el aviso.
// Recibe las referencias del contador para que también pueda actualizarlas al cambiar el token.
export function useInactividad({
  user, // es el payload decodificado del JWT, o null si no hay sesión
  cerrarYVolverAlInicio, // acción que cierra la sesión y vuelve al inicio
  ultimaActividadRef, // referencia del ultimo momento de inactividad (Date.now() del último clic, tecla o scroll)
  sesionIniciadaRef, // referencia de la bandera que indica si el reloj de inactividad ya arrancó para esta sesión
}) {

  const ultimoGuardado = useRef(0); // timestamp (ms) de la última vez que se escribió en localStorage (limita a 1 vez por segundo)
  const [mostrarAviso, setMostrarAviso] = useState(false); // true cuando falta poco para vencer y debe mostrarse el cartel de advertencia
  const [segundosRestantes, setSegundosRestantes] = useState(0); // cuenta regresiva en segundos que se muestra dentro del cartel de aviso

  // Marca la actividad del usuario y guarda la hora en localStorage para que otras pestañas también la vean.
  const marcarActividad = useCallback((evento) => {
    // Ignora los eventos del aviso para que no desaparezca antes del clic.
    if (esDelDialogo(evento)) {
      return;
    }

    const ahora = Date.now();
    ultimaActividadRef.current = ahora;
    setMostrarAviso(false);
    setSegundosRestantes(0);
    // Escribir en localStorage dispara el evento "storage" en las otras pestañas.
    // Limita a 1 vez por segundo para no saturar el storage y el evento.
    if (ahora - ultimoGuardado.current > 1000) {
      ultimoGuardado.current = ahora;
      localStorage.setItem(ACTIVIDAD_KEY, String(ahora));
    }
  }, [ultimaActividadRef]);

  useEffect(() => {
    function alCambiarActividad(evento) {
      if (evento.key === ACTIVIDAD_KEY && evento.newValue) {
        ultimaActividadRef.current = Number(evento.newValue);
        setMostrarAviso(false);
      }
    }

    window.addEventListener("storage", alCambiarActividad);
    return () => window.removeEventListener("storage", alCambiarActividad);
  }, [ultimaActividadRef]);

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
      const tiempoInactivo = Date.now() - ultimaActividadRef.current;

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
  }, [user, cerrarYVolverAlInicio, ultimaActividadRef]);

  return {
    mostrarAviso,
    segundosRestantes,
    marcarActividad,
  };
}
