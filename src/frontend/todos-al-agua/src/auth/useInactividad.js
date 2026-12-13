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
  // el target contiene el elemento del DOM donde ocurrió el evento (ej: un botón, un input, etc.)
  if (evento.target === null || evento.target === undefined) {
    return false;
  }
  // verifica que el eveto tenga el método closest
  // el método closest busca un ancestro del elemento que coincida
  if (typeof evento.target.closest !== "function") {
    return false;
  }
  // verifica que el evento haya ocurrido dentro del dialogo de aviso, haciendo que no se cuente como actividad del usuario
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
    // Ignora el pointerdown dentro del aviso para que no se oculte antes del click del botón.
    // "Seguir conectado" registra la actividad después, cuando extiende la sesión.
    if (esDelDialogo(evento)) {
      return;
    }

    const ahora = Date.now();
    ultimaActividadRef.current = ahora;
    setMostrarAviso(false);
    setSegundosRestantes(0);
    // Escribir en localStorage dispara el evento "storage" en las otras pestañas.
    // Limita a 1 vez por segundo para no saturar el storage y el evento.
    if (ahora - ultimoGuardado.current > 1000) {// calcula si pasó más de 1 segundo desde la última vez que se guardó la actividad
      ultimoGuardado.current = ahora;
      localStorage.setItem(ACTIVIDAD_KEY, String(ahora)); // guarda la hora de la última actividad en localStorage para que otras pestañas puedan leerla
    }
  }, [ultimaActividadRef]);

  useEffect(() => {
    function alCambiarActividad(evento) {
      // evento.key es el nombre de la clave que cambió en localStorage
      // Si cambia la hora de actividad, evento.key contiene el valor de ACTIVIDAD_KEY:
      // "todos-al-agua.last-activity".
      if (evento.key === ACTIVIDAD_KEY && evento.newValue) { // verifica que la clave sea la de la última actividad y que se le esté por asignar un valor (evento.newValue no es null ni undefined)
        ultimaActividadRef.current = Number(evento.newValue); // asignamos el valor de la última actividad a la referencia, convirtiéndolo a número
        setMostrarAviso(false); // seteamos mostrarAviso en false para ocultar el aviso de inactividad
      }
    }

    window.addEventListener("storage", alCambiarActividad);
    return () => window.removeEventListener("storage", alCambiarActividad); // hace que borre el listener cuando se desmonta el componente para evitar fugas de memoria
  }, [ultimaActividadRef]);

  // Cuando se inicia la sesión, se marca la actividad para que el reloj de inactividad arranque.
  useEffect(() => {
    if (!user) {
      sesionIniciadaRef.current = false; // resetea la bandera de sesión iniciada cuando no hay usuario para que el reloj no empieze a contar hasta que haya un usuario
      return;
    }
    if (sesionIniciadaRef.current) { // si la bandera de sesión iniciada es true, significa que el reloj ya arrancó para esta sesión, por lo que no hace falta reiniciarlo
      return;
    }
    ultimaActividadRef.current = Date.now();
    sesionIniciadaRef.current = true;
  }, [user, sesionIniciadaRef, ultimaActividadRef]);

  // si hay un usuario activo, se registran los sensores de actividad (click, scroll, tecla) para reiniciar el reloj de inactividad.
  useEffect(() => {
    if (!user) {
      return undefined;
    }

    window.addEventListener("pointerdown", marcarActividad);
    window.addEventListener("keydown", marcarActividad);
    window.addEventListener("scroll", marcarActividad);

    return () => { // se les habilita un listener para que cuando se desmonte el componente, se eliminen los listeners de actividad para evitar fugas de memoria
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
