import { useEffect, useState } from "react";
import { apiMenu } from "../api/client";
import menu from "../data/menu.json";

// Muestra la carta del JSON al instante y la reemplaza
// silenciosamente por la de la base cuando responde.
export function useMenu() {
  const [menuActual, setMenuActual] = useState(menu.menu);

  useEffect(() => {
    apiMenu
      .getAll()
      .then((datos) => {
        if (Array.isArray(datos) && datos.length) setMenuActual(datos);
      })
      .catch(() => {}); // si falla, se queda con el JSON
  }, []);

  return menuActual;
}
