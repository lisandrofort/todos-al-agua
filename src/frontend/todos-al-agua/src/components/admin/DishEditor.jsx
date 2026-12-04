import { useEffect, useState } from "react";
import DishCards from "./DishCards";
import DishTable from "./DishTable";

const CONSULTA_MOVIL = "(max-width: 640px)";

function esMovil() {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia(CONSULTA_MOVIL).matches;
}

// Un solo editor de platos: decide con un if qué vista montar. Antes se
// montaban la tabla y las tarjetas juntas, con los mismos inputs duplicados.
export default function DishEditor({
  layout,
  items,
  onChange,
  onRemove,
}) {
  const [movil, setMovil] = useState(esMovil);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return undefined;
    }

    const consulta = window.matchMedia(CONSULTA_MOVIL);
    function alCambiar(evento) {
      setMovil(evento.matches);
    }

    if (typeof consulta.addEventListener === "function") {
      consulta.addEventListener("change", alCambiar);
      return () => consulta.removeEventListener("change", alCambiar);
    }
    consulta.addListener(alCambiar);
    return () => consulta.removeListener(alCambiar);
  }, []);

  const props = {
    items: items,
    onChange: onChange,
    onRemove: onRemove,
  };

  let vista;
  if (layout === "tarjetas" || (layout !== "tabla" && movil)) {
    vista = <DishCards {...props} />;
  } else {
    vista = <DishTable {...props} />;
  }

  return vista;
}
