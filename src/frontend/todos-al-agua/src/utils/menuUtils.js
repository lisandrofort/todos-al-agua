// Funciones auxiliares del editor administrativo del menú.
// Las usan sus componentes y acciones para copiar, leer, validar y preparar los datos.
// No son funciones de botones: las llamadas ocurren dentro de la lógica del editor.

// Crea una copia independiente del valor usando serialización JSON.
export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// Convierte un valor a texto limpio; si falta, devuelve una cadena vacía.
function texto(value) {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).trim();
}

// Indica si el valor está vacío o no fue proporcionado.
function estaVacio(value) {
  if (value === null || value === undefined || value === "") {
    return true;
  }
  return false;
}

// Devuelve los platos de una categoría, o un arreglo vacío si no tiene.
export function itemsDe(categoria) {
  if (categoria !== null && categoria !== undefined && categoria.items) {
    return categoria.items;
  }
  return [];
}

// Convierte un precio vacío en null y los demás valores a número.
export function toPrice(value) {
  if (estaVacio(value)) {
    return null;
  }
  return Number(value);
}

// Comprueba que el precio sea un número finito y no negativo.
function isValidPrice(value) {
  if (estaVacio(value)) {
    return false;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0;
}

// Acepta el precio simple vacío o comprueba que sea un precio válido.
function isValidPrecioSimple(value) {
  if (estaVacio(value)) {
    return true;
  }
  return isValidPrice(value);
}

// Revisa la estructura, los nombres y los precios del menú; devuelve un mensaje si hay errores.
export function validateMenu(menu) {
  if (!Array.isArray(menu)) {
    return "El menú no es válido.";
  }

  for (const category of menu) {
    if (!texto(category.categoria)) {
      return "Todas las categorías deben tener un nombre.";
    }

    const items = itemsDe(category);
    const nombresVistos = new Set();

    for (const item of items) {
      const nombre = texto(item.nombre);
      if (!nombre) {
        return "Todos los platos deben tener un nombre.";
      }

      // El backend no controla duplicados: los detectamos acá, ignorando mayúsculas.
      const claveNombre = nombre.toLowerCase();
      if (nombresVistos.has(claveNombre)) {
        return (
          "Hay platos repetidos en la categoría \"" +
          texto(category.categoria) +
          "\": \"" +
          nombre +
          "\"."
        );
      }
      nombresVistos.add(claveNombre);

      if (!isValidPrecioSimple(item.precio)) {
        return "El precio debe ser un número válido y mayor o igual a cero.";
      }
    }
  }

  return "";
}

// Limpia categorías y platos y prepara sus campos para guardarlos en la API.
export function normalizeForSave(menu) {
  const menuNormalizado = [];
  if (!Array.isArray(menu)) {
    return menuNormalizado;
  }

  for (const category of menu) {
    const categoryNormalizada = {
      ...category,
      categoria: texto(category.categoria),
    };
    const itemsNormalizados = [];

    for (const item of itemsDe(category)) {
      const itemNormalizado = {
        ...item,
        nombre: texto(item.nombre),
        descripcion: texto(item.descripcion),
        promocion: texto(item.promocion),
        precio: toPrice(item.precio),
      };
      itemsNormalizados.push(itemNormalizado);
    }

    categoryNormalizada.items = itemsNormalizados;
    menuNormalizado.push(categoryNormalizada);
  }

  return menuNormalizado;
}
