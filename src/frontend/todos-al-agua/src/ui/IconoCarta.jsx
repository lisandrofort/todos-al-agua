import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ICONOS_CARTA } from "./iconosCarta";

const COMPONENTES = Object.fromEntries(
  ICONOS_CARTA.map(({ clave, icono }) => [clave, icono]),
);

export default function IconoCarta({ clave, className }) {
  const icono = COMPONENTES[clave] ?? COMPONENTES["plate-wheat"];

  if (icono?.prefix) {
    return <FontAwesomeIcon icon={icono} className={className} />;
  }

  const Componente = icono;
  return <Componente className={className} />;
}
