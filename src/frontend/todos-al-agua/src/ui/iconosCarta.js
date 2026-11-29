import {
  faBacon,
  faBeerMugEmpty,
  faBowlFood,
  faBurger,
  faCakeCandles,
  faCloudMeatball,
  faCookieBite,
  faCow,
  faDrumstickBite,
  faFish,
  faGlassWater,
  faHotdog,
  faJarWheat,
  faLeaf,
  faMugHot,
  faPizzaSlice,
  faPlateWheat,
  faWheatAwnCircleExclamation,
  faWineGlass,
} from "@fortawesome/free-solid-svg-icons";
import { Utensils } from "lucide-react";
import EmpanadaIcon from "./EmpanadaIcon";

export const ICONOS_CARTA = [
  { clave: "bowl-food", etiqueta: "Bol de comida", icono: faBowlFood },
  { clave: "jar-wheat", etiqueta: "Frasco / salsa", icono: faJarWheat },
  { clave: "fish", etiqueta: "Pescado", icono: faFish },
  { clave: "empanada", etiqueta: "Empanada", icono: EmpanadaIcon },
  { clave: "wheat-awn-circle-exclamation", etiqueta: "Sin TACC", icono: faWheatAwnCircleExclamation },
  { clave: "pizza-slice", etiqueta: "Pizza", icono: faPizzaSlice },
  { clave: "leaf", etiqueta: "Hoja / ensalada", icono: faLeaf },
  { clave: "utensils", etiqueta: "Cubiertos", icono: Utensils },
  { clave: "plate-wheat", etiqueta: "Plato con trigo", icono: faPlateWheat },
  { clave: "burger", etiqueta: "Hamburguesa", icono: faBurger },
  { clave: "cow", etiqueta: "Carne vacuna", icono: faCow },
  { clave: "drumstick-bite", etiqueta: "Pollo", icono: faDrumstickBite },
  { clave: "bacon", etiqueta: "Cerdo / bacon", icono: faBacon },
  { clave: "hotdog", etiqueta: "Sándwich", icono: faHotdog },
  { clave: "cloud-meatball", etiqueta: "Medallón", icono: faCloudMeatball },
  { clave: "cookie-bite", etiqueta: "Confitería", icono: faCookieBite },
  { clave: "mug-hot", etiqueta: "Café", icono: faMugHot },
  { clave: "cake-candles", etiqueta: "Postre", icono: faCakeCandles },
  { clave: "wine-glass", etiqueta: "Vino", icono: faWineGlass },
  { clave: "beer-mug-empty", etiqueta: "Cerveza", icono: faBeerMugEmpty },
  { clave: "glass-water", etiqueta: "Bebida sin alcohol", icono: faGlassWater },
];

export function iconoPorClave(clave) {
  return (
    ICONOS_CARTA.find((item) => item.clave === clave)?.icono ?? faPlateWheat
  );
}
