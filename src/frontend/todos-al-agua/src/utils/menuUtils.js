import { formatPrice } from "./formatPrice";

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// Devuelve el texto limpio sin explotar si el campo viene nulo o ausente.
function texto(value) {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).trim();
}

function estaVacio(value) {
  if (value === null || value === undefined || value === "") {
    return true;
  }
  return false;
}

// Los items pueden faltar en datos viejos: siempre devolvemos un arreglo.
export function itemsDe(categoria) {
  if (categoria !== null && categoria !== undefined && categoria.items) {
    return categoria.items;
  }
  return [];
}

// Convierte precios antiguos por tamaño en una nota de texto y los quita del plato.
export function convertirPreciosPorTamano(menu) {
  if (!Array.isArray(menu)) {
    return [];
  }

  const menuActualizado = [];
  for (const categoria of menu) {
    const categoriaActualizada = { ...categoria };
    const itemsActualizados = [];

    for (const item of itemsDe(categoria)) {
      const itemActualizado = { ...item };
      if (item.precios !== null && item.precios !== undefined) {
        const detalles = [];
        if (!estaVacio(item.precios.chica)) {
          detalles.push("Chica: " + formatPrice(item.precios.chica));
        }
        if (!estaVacio(item.precios.grande)) {
          detalles.push("Grande: " + formatPrice(item.precios.grande));
        }

        if (detalles.length > 0) {
          let descripcion = texto(item.descripcion);
          if (descripcion !== "") {
            descripcion = descripcion + " · ";
          }
          itemActualizado.descripcion = descripcion + detalles.join(" / ");
        }
        delete itemActualizado.precios;
      }
      itemsActualizados.push(itemActualizado);
    }

    categoriaActualizada.items = itemsActualizados;
    menuActualizado.push(categoriaActualizada);
  }

  return menuActualizado;
}

export function toPrice(value) {
  if (estaVacio(value)) {
    return null;
  }
  return Number(value);
}

function isValidPrice(value) {
  if (estaVacio(value)) {
    return false;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0;
}

// El precio único puede quedar vacío; en ese caso se guarda como null.
function isValidPrecioSimple(value) {
  if (estaVacio(value)) {
    return true;
  }
  return isValidPrice(value);
}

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

export function normalizeForSave(menu) {
  const menuConvertido = convertirPreciosPorTamano(menu);
  const menuNormalizado = [];

  for (const category of menuConvertido) {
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
