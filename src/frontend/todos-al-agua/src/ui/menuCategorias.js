import {
  FishIcon,
  LeafIcon,
  PastaIcon,
  PizzaIcon,
  PlateIcon,
} from "./icons";
import {
  BeerIcon,
  BondiolaIcon,
  BurgerIcon,
  CakeIcon,
  CoffeeIcon,
  CroissantIcon,
  EmpanadaIcon,
  MedallonIcon,
  MilanesaIcon,
  PolloIcon,
  SalsaIcon,
  SandwichIcon,
  SinTaccIcon,
  SodaIcon,
  WineIcon,
} from "./menuIcons";

const VISUALES = [
  { nombre: "Pastas", Icono: PastaIcon, color: "#c98a1e", fondo: "#fdf4e2" },
  { nombre: "Salsas", Icono: SalsaIcon, color: "#b85c38", fondo: "#fbece5" },
  { nombre: "De Mar", Icono: FishIcon, color: "#2a8fa8", fondo: "#e6f5f8" },
  { nombre: "Empanadas", Icono: EmpanadaIcon, color: "#d99a2b", fondo: "#fdf2df" },
  { nombre: "Celiacos", Icono: SinTaccIcon, color: "#6f9e4a", fondo: "#edf6e7" },
  { nombre: "Pizzas", Icono: PizzaIcon, color: "#c6544f", fondo: "#fdeceb" },
  { nombre: "Ensaladas", Icono: LeafIcon, color: "#6c9e3f", fondo: "#eef6e7" },
  { nombre: "Nuestros Platos", Icono: PlateIcon, color: "#8b6f47", fondo: "#f6f0e8" },
  { nombre: "Hamburguesas", Icono: BurgerIcon, color: "#c46b2f", fondo: "#fbeee4" },
  { nombre: "Milanesas (Carne)", Icono: MilanesaIcon, color: "#b84b4b", fondo: "#fbeaea" },
  { nombre: "Milanesas (Pollo)", Icono: MilanesaIcon, color: "#c79a37", fondo: "#fbf4e3" },
  { nombre: "Bondiolas", Icono: BondiolaIcon, color: "#a86b3c", fondo: "#f8eee6" },
  { nombre: "Lomos (Sandwich)", Icono: SandwichIcon, color: "#c28a4a", fondo: "#faf0e4" },
  { nombre: "Lomos (Medallón)", Icono: MedallonIcon, color: "#9b6b3e", fondo: "#f5ede5" },
  { nombre: "Pollo (Pech-Muslo)", Icono: PolloIcon, color: "#c79a37", fondo: "#fbf4e3" },
  { nombre: "Confiteria", Icono: CroissantIcon, color: "#a86493", fondo: "#f8ecf5" },
  { nombre: "Cafeteria", Icono: CoffeeIcon, color: "#7a4b2a", fondo: "#f2e9e2" },
  { nombre: "Postres", Icono: CakeIcon, color: "#c4527a", fondo: "#fdeef3" },
  { nombre: "Vinos", Icono: WineIcon, color: "#7d2c4a", fondo: "#f7eaf0" },
  { nombre: "Cervezas", Icono: BeerIcon, color: "#c98a1e", fondo: "#fdf4de" },
  { nombre: "Bebidas Sin Alcohol", Icono: SodaIcon, color: "#2c9fb5", fondo: "#e7f6f9" },
];

export function categoriaVisual(nombre) {
  return (
    VISUALES.find((visual) => visual.nombre === nombre) ?? {
      Icono: PlateIcon,
      color: "#8b6f47",
      fondo: "#f6f0e8",
    }
  );
}
