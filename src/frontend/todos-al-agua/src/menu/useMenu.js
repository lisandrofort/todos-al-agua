import { useEffect, useState } from "react";
import { apiMenu } from "../api/servicios";

// Carga el menú de Firestore y expone el estado de carga y los errores.
export function useMenuState() {
  const [menuActual, setMenuActual] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    apiMenu
      .getAll()
      .then((datos) => {
        if (!activo) {
          return;
        }

        if (Array.isArray(datos)) {
          setMenuActual(datos);
          setError("");
        } else {
          console.warn("La API no devolvió una lista de categorías.");
          setError("El servidor devolvió un menú con formato no válido.");
        }
        setCargando(false);
      })
      .catch((cause) => {
        if (!activo) {
          return;
        }
        console.warn("No se pudo cargar el menú desde la API.", cause);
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
  };
}
