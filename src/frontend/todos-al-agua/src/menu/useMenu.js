import { useEffect, useState } from "react";
import { apiMenu } from "../api/client";
import menu from "../data/menu.json";
import { convertirPreciosPorTamano } from "../utils/menuUtils";

const menuSemilla = convertirPreciosPorTamano(menu.menu);

// Expone el estado completo: ante un error o una respuesta inválida se muestra
// la semilla; una lista vacía es un menú válido.
export function useMenuState() {
  const [menuActual, setMenuActual] = useState(menuSemilla);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [usandoFallback, setUsandoFallback] = useState(false);

  useEffect(() => {
    let activo = true;

    apiMenu
      .getAll()
      .then((datos) => {
        if (!activo) {
          return;
        }

        if (Array.isArray(datos)) {
          setMenuActual(convertirPreciosPorTamano(datos));
          setError("");
          setUsandoFallback(false);
        } else {
          console.warn("La API no devolvió una lista de categorías; se usa la carta de ejemplo.");
          setUsandoFallback(true);
          setError("El servidor devolvió un menú con formato no válido; se muestra la carta de ejemplo.");
        }
        setCargando(false);
      })
      .catch((cause) => {
        if (!activo) {
          return;
        }
        console.warn("No se pudo cargar el menú desde la API; se usa la carta de ejemplo.", cause);
        setUsandoFallback(true);
        setError("No se pudo cargar el menú desde el servidor.");
        setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  return {
    menu: menuActual,
    cargando: cargando,
    error: error,
    usandoFallback: usandoFallback,
  };
}

// Mantiene la firma original: quien la usa sigue recibiendo el array.
export function useMenu() {
  const estado = useMenuState();
  return estado.menu;
}
