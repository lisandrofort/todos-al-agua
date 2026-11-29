import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Utensils } from "lucide-react";
import EmpanadaIcon from "./EmpanadaIcon";
import { iconoPorClave } from "./iconosCarta";

const COMPONENTES = {
  empanada: EmpanadaIcon,
  utensils: Utensils,
};

export default function IconoCarta({ clave, className }) {
  const icono = iconoPorClave(clave);

  if (icono?.prefix) {
    return <FontAwesomeIcon icon={icono} className={className} />;
  }

  const Componente = COMPONENTES[clave] ?? EmpanadaIcon;
  return <Componente className={className} />;
}
