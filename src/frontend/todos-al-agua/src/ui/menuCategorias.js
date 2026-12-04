// Icono por defecto según el nombre de la categoría. El admin puede
// sobrescribirlo guardando los campos opcionales `icono` y `color` en Firestore.
const VISUALES = [
  { nombre: "Pastas", clave: "bowl-food", color: "#c98a1e", fondo: "#fdf4e2" },
  { nombre: "Salsas", clave: "jar-wheat", color: "#b85c38", fondo: "#fbece5" },
  { nombre: "De Mar", clave: "fish", color: "#2a8fa8", fondo: "#e6f5f8" },
  { nombre: "Empanadas", clave: "empanada", color: "#d99a2b", fondo: "#fdf2df" },
  { nombre: "Celiacos", clave: "wheat-awn-circle-exclamation", color: "#6f9e4a", fondo: "#edf6e7" },
  { nombre: "Pizzas", clave: "pizza-slice", color: "#c6544f", fondo: "#fdeceb" },
  { nombre: "Ensaladas", clave: "leaf", color: "#6c9e3f", fondo: "#eef6e7" },
  { nombre: "Nuestros Platos", clave: "utensils", color: "#8b6f47", fondo: "#f6f0e8" },
  { nombre: "Hamburguesas", clave: "burger", color: "#c46b2f", fondo: "#fbeee4" },
  { nombre: "Milanesas (Carne)", clave: "cow", color: "#b84b4b", fondo: "#fbeaea" },
  { nombre: "Milanesas (Pollo)", clave: "drumstick-bite", color: "#c79a37", fondo: "#fbf4e3" },
  { nombre: "Bondiolas", clave: "bacon", color: "#a86b3c", fondo: "#f8eee6" },
  { nombre: "Lomos (Sandwich)", clave: "hotdog", color: "#c28a4a", fondo: "#faf0e4" },
  { nombre: "Lomos (Medallón)", clave: "cloud-meatball", color: "#9b6b3e", fondo: "#f5ede5" },
  { nombre: "Pollo (Pech-Muslo)", clave: "drumstick-bite", color: "#c79a37", fondo: "#fbf4e3" },
  { nombre: "Confiteria", clave: "cookie-bite", color: "#a86493", fondo: "#f8ecf5" },
  { nombre: "Cafeteria", clave: "mug-hot", color: "#7a4b2a", fondo: "#f2e9e2" },
  { nombre: "Postres", clave: "cake-candles", color: "#c4527a", fondo: "#fdeef3" },
  { nombre: "Vinos", clave: "wine-glass", color: "#7d2c4a", fondo: "#f7eaf0" },
  { nombre: "Cervezas", clave: "beer-mug-empty", color: "#c98a1e", fondo: "#fdf4de" },
  { nombre: "Bebidas Sin Alcohol", clave: "glass-water", color: "#2c9fb5", fondo: "#e7f6f9" },
];

const FALLBACK = {
  clave: "plate-wheat",
  color: "#8b6f47",
  fondo: "#f6f0e8",
};

function valorGuardado(guardado, campo) {
  if (guardado === null || guardado === undefined) {
    return null;
  }
  const valor = guardado[campo];
  if (valor === null || valor === undefined || valor === "") {
    return null;
  }
  return valor;
}

// El segundo argumento es opcional: si quien llama guardó icono/color, se prefieren
// aunque el nombre de la categoría haya cambiado.
export function categoriaVisual(nombre, guardado) {
  let visual = FALLBACK;

  for (const candidato of VISUALES) {
    if (candidato.nombre === nombre) {
      visual = candidato;
      break;
    }
  }

  let clave = visual.clave;
  const iconoGuardado = valorGuardado(guardado, "icono");
  if (iconoGuardado !== null) {
    clave = iconoGuardado;
  }

  let color = visual.color;
  const colorGuardado = valorGuardado(guardado, "color");
  if (colorGuardado !== null) {
    color = colorGuardado;
  }

  let fondo = visual.fondo;
  const fondoGuardado = valorGuardado(guardado, "fondo");
  if (fondoGuardado !== null) {
    fondo = fondoGuardado;
  }

  return { clave: clave, color: color, fondo: fondo };
}
