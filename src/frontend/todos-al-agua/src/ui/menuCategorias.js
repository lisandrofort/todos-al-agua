import {
  faBacon,
  faBeer,
  faBowlFood,
  faBreadSlice,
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

// Equivalente local de "plate-utensils" (icono Pro): plato + cubiertos.
const faPlateUtensils = {
  prefix: "fas",
  iconName: "plate-utensils",
  icon: [
    48,
    48,
    [],
    "f000",
    "M24 8a16 16 0 1 0 0 32 16 16 0 0 0 0-32Zm0 6a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM8 6v10M12 6v10M16 6v10M8 16c0 4 8 4 8 0v26M38 6c2 5 1 11-4 15V6h4ZM34 21v21",
  ],
};

// Iconos de Font Awesome Free (solid) por categoría de la carta.
const VISUALES = [
  { nombre: "Pastas", icono: faBowlFood, color: "#c98a1e", fondo: "#fdf4e2" },
  { nombre: "Salsas", icono: faJarWheat, color: "#b85c38", fondo: "#fbece5" },
  { nombre: "De Mar", icono: faFish, color: "#2a8fa8", fondo: "#e6f5f8" },
  { nombre: "Empanadas", icono: faBreadSlice, color: "#d99a2b", fondo: "#fdf2df" },
  { nombre: "Celiacos", icono: faWheatAwnCircleExclamation, color: "#6f9e4a", fondo: "#edf6e7" },
  { nombre: "Pizzas", icono: faPizzaSlice, color: "#c6544f", fondo: "#fdeceb" },
  { nombre: "Ensaladas", icono: faLeaf, color: "#6c9e3f", fondo: "#eef6e7" },
  { nombre: "Nuestros Platos", icono: faPlateUtensils, color: "#8b6f47", fondo: "#f6f0e8" },
  { nombre: "Hamburguesas", icono: faBurger, color: "#c46b2f", fondo: "#fbeee4" },
  { nombre: "Milanesas (Carne)", icono: faCow, color: "#b84b4b", fondo: "#fbeaea" },
  { nombre: "Milanesas (Pollo)", icono: faDrumstickBite, color: "#c79a37", fondo: "#fbf4e3" },
  { nombre: "Bondiolas", icono: faBacon, color: "#a86b3c", fondo: "#f8eee6" },
  { nombre: "Lomos (Sandwich)", icono: faHotdog, color: "#c28a4a", fondo: "#faf0e4" },
  { nombre: "Lomos (Medallón)", icono: faCloudMeatball, color: "#9b6b3e", fondo: "#f5ede5" },
  { nombre: "Pollo (Pech-Muslo)", icono: faDrumstickBite, color: "#c79a37", fondo: "#fbf4e3" },
  { nombre: "Confiteria", icono: faCookieBite, color: "#a86493", fondo: "#f8ecf5" },
  { nombre: "Cafeteria", icono: faMugHot, color: "#7a4b2a", fondo: "#f2e9e2" },
  { nombre: "Postres", icono: faCakeCandles, color: "#c4527a", fondo: "#fdeef3" },
  { nombre: "Vinos", icono: faWineGlass, color: "#7d2c4a", fondo: "#f7eaf0" },
  { nombre: "Cervezas", icono: faBeer, color: "#c98a1e", fondo: "#fdf4de" },
  { nombre: "Bebidas Sin Alcohol", icono: faGlassWater, color: "#2c9fb5", fondo: "#e7f6f9" },
];

export function categoriaVisual(nombre) {
  return (
    VISUALES.find((visual) => visual.nombre === nombre) ?? {
      icono: faPlateWheat,
      color: "#8b6f47",
      fondo: "#f6f0e8",
    }
  );
}
