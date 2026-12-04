/* eslint-disable react-refresh/only-export-components */
import { useId } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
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
  faGlassWater,
  faHotdog,
  faJarWheat,
  faMugHot,
  faPizzaSlice,
  faPlateWheat,
  faWheatAwnCircleExclamation,
  faWineGlass,
} from "@fortawesome/free-solid-svg-icons";
import { Utensils } from "lucide-react";

// Plantilla común de los SVG dibujados a mano.
function Icon({
  children,
  viewBox = "0 0 24 24",
  strokeWidth = 1.8,
  ...props
}) {
  return (
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

/* Empanada basada en un dibujo de dumplings de Victor Berbel.
   Fuente: https://www.svgrepo.com/svg/316966/dumplings/
   Licencia: dominio público — https://www.svgrepo.com/page/licensing/#PD
   Autor: https://dribbble.com/victorbrb
   Subido a SVG Repo (www.svgrepo.com) con SVG Repo Mixer Tools. */
function DibujoEmpanada(props) {
  const id = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 -7.81 35.627 35.627"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <g id={id + "-1"} data-name="Frame 22" transform="translate(-10.187 -18)">
        <path
          id={id + "-2"}
          data-name="Path 139"
          d="M28,20A16.024,16.024,0,0,0,12.2,33.51a1.126,1.126,0,0,0,.98,1.269A77.778,77.778,0,0,0,28,36a77.778,77.778,0,0,0,14.819-1.221,1.126,1.126,0,0,0,.98-1.269A16.024,16.024,0,0,0,28,20ZM10.226,33.2a17.993,17.993,0,0,1,35.549,0,3.124,3.124,0,0,1-2.569,3.545A79.735,79.735,0,0,1,28,38a79.736,79.736,0,0,1-15.206-1.259A3.124,3.124,0,0,1,10.226,33.2Z"
          fill="#2d2d2d"
          fillRule="evenodd"
        />
        <path
          id={id + "-3"}
          data-name="Path 140"
          d="M28,23a1,1,0,0,1,1,1v4a1,1,0,0,1-2,0V24A1,1,0,0,1,28,23Z"
          fill="#2d2d2d"
          fillRule="evenodd"
        />
        <path
          id={id + "-4"}
          data-name="Path 141"
          d="M21.5,24.742a1,1,0,0,1,1.366.366l2,3.464a1,1,0,1,1-1.732,1l-2-3.464A1,1,0,0,1,21.5,24.742Z"
          fill="#2d2d2d"
          fillRule="evenodd"
        />
        <path
          id={id + "-5"}
          data-name="Path 142"
          d="M16.742,29.5a1,1,0,0,1,1.366-.366l3.464,2a1,1,0,1,1-1,1.732l-3.464-2A1,1,0,0,1,16.742,29.5Z"
          fill="#2d2d2d"
          fillRule="evenodd"
        />
        <path
          id={id + "-6"}
          data-name="Path 143"
          d="M34.5,24.742a1,1,0,0,1,.366,1.366l-2,3.464a1,1,0,1,1-1.732-1l2-3.464A1,1,0,0,1,34.5,24.742Z"
          fill="#2d2d2d"
          fillRule="evenodd"
        />
        <path
          id={id + "-7"}
          data-name="Path 144"
          d="M39.258,29.5a1,1,0,0,1-.366,1.366l-3.464,2a1,1,0,0,1-1-1.732l3.464-2A1,1,0,0,1,39.258,29.5Z"
          fill="#2d2d2d"
          fillRule="evenodd"
        />
      </g>
    </svg>
  );
}

// Un solo componente: elegís el dibujo con el prop "nombre".
export function Icono({ nombre, ...props }) {
  switch (nombre) {
    case "check":
      return (
        <Icon strokeWidth="2.5" {...props}>
          <path d="m5 12 4 4L19 6" />
        </Icon>
      );
    case "check-circle":
      return (
        <Icon strokeWidth="2" {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 2.5 2.5L16.5 9" />
        </Icon>
      );
    case "clock":
      return (
        <Icon {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </Icon>
      );
    case "mail":
      return (
        <Icon {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m4 7 8 6 8-6" />
        </Icon>
      );
    case "pin":
      return (
        <Icon {...props}>
          <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </Icon>
      );
    case "pasta":
      return (
        <Icon {...props}>
          <path d="M4 11h16" />
          <path d="M5 11c0 4 3 7 7 7s7-3 7-7" />
          <path d="M7 5c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1" />
          <path d="M7 8c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1" />
        </Icon>
      );
    case "fish":
      return (
        <Icon {...props}>
          <path d="M4 12c3-4 8-6 12-5 2 .5 3.5 1.5 4.5 3-1 1.5-2.5 2.5-4.5 3-4 1-9-1-12-1Z" />
          <path d="m20 10 2-2v8l-2-2" />
          <circle cx="9" cy="11" r="0.9" fill="currentColor" stroke="none" />
        </Icon>
      );
    case "pizza":
      return (
        <Icon {...props}>
          <path d="M12 3 3 20h18L12 3Z" />
          <path d="M7 14h10" />
          <circle cx="11" cy="10" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="9.5" cy="16" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="16" r="0.9" fill="currentColor" stroke="none" />
        </Icon>
      );
    case "leaf":
      return (
        <Icon {...props}>
          <path d="M20 4c-8 0-14 4-14 10 0 3 2 5 5 5 6 0 9-7 9-15Z" />
          <path d="M5 20c3-5 7-9 12-12" />
        </Icon>
      );
    case "plate":
      return (
        <Icon {...props}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4" />
        </Icon>
      );
    case "star":
      return (
        <Icon strokeWidth="1.9" {...props}>
          <path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8L12 3Z" />
        </Icon>
      );
    case "sprout":
      return (
        <Icon {...props}>
          <path d="M12 21v-7" />
          <path d="M12 14c0-4 3-7 8-7 0 5-3 7-8 7Z" />
          <path d="M12 16c0-3-2-5-6-5 0 4 2 5 6 5Z" />
          <path d="M5 21h14" />
        </Icon>
      );
    case "basket":
      return (
        <Icon {...props}>
          <path d="M4 10h16l-1.5 8a2 2 0 0 1-2 1.6H7.5a2 2 0 0 1-2-1.6L4 10Z" />
          <path d="M8 10 11 5" />
          <path d="M16 10 13 5" />
          <path d="M8 14h8" />
        </Icon>
      );
    case "store":
      return (
        <Icon {...props}>
          <path d="M3 9h18l-1 3H4L3 9Z" />
          <path d="M5 12v7h14v-7" />
          <path d="M9 19v-4h6v4" />
          <path d="M4 6h16" />
        </Icon>
      );
    case "empanada":
      return <DibujoEmpanada {...props} />;
    case "bowl-food":
      return <FontAwesomeIcon icon={faBowlFood} {...props} />;
    case "jar-wheat":
      return <FontAwesomeIcon icon={faJarWheat} {...props} />;
    case "wheat-awn-circle-exclamation":
      return <FontAwesomeIcon icon={faWheatAwnCircleExclamation} {...props} />;
    case "pizza-slice":
      return <FontAwesomeIcon icon={faPizzaSlice} {...props} />;
    case "utensils":
      return <Utensils {...props} />;
    case "plate-wheat":
      return <FontAwesomeIcon icon={faPlateWheat} {...props} />;
    case "burger":
      return <FontAwesomeIcon icon={faBurger} {...props} />;
    case "cow":
      return <FontAwesomeIcon icon={faCow} {...props} />;
    case "drumstick-bite":
      return <FontAwesomeIcon icon={faDrumstickBite} {...props} />;
    case "bacon":
      return <FontAwesomeIcon icon={faBacon} {...props} />;
    case "hotdog":
      return <FontAwesomeIcon icon={faHotdog} {...props} />;
    case "cloud-meatball":
      return <FontAwesomeIcon icon={faCloudMeatball} {...props} />;
    case "cookie-bite":
      return <FontAwesomeIcon icon={faCookieBite} {...props} />;
    case "mug-hot":
      return <FontAwesomeIcon icon={faMugHot} {...props} />;
    case "cake-candles":
      return <FontAwesomeIcon icon={faCakeCandles} {...props} />;
    case "wine-glass":
      return <FontAwesomeIcon icon={faWineGlass} {...props} />;
    case "beer-mug-empty":
      return <FontAwesomeIcon icon={faBeerMugEmpty} {...props} />;
    case "glass-water":
      return <FontAwesomeIcon icon={faGlassWater} {...props} />;
    default:
      return <FontAwesomeIcon icon={faPlateWheat} {...props} />;
  }
}

// Opciones del editor: clave que se guarda en la base → texto visible.
export const ICONOS_CARTA = {
  "bowl-food": "Bol de comida",
  "jar-wheat": "Frasco / salsa",
  fish: "Pescado",
  empanada: "Empanada",
  "wheat-awn-circle-exclamation": "Sin TACC",
  "pizza-slice": "Pizza",
  leaf: "Hoja / ensalada",
  utensils: "Cubiertos",
  "plate-wheat": "Plato con trigo",
  burger: "Hamburguesa",
  cow: "Carne vacuna",
  "drumstick-bite": "Pollo",
  bacon: "Cerdo / bacon",
  hotdog: "Sándwich",
  "cloud-meatball": "Medallón",
  "cookie-bite": "Confitería",
  "mug-hot": "Café",
  "cake-candles": "Postre",
  "wine-glass": "Vino",
  "beer-mug-empty": "Cerveza",
  "glass-water": "Bebida sin alcohol",
};
