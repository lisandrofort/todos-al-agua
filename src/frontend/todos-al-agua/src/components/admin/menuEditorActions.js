/*
 * Rol: modificar el borrador del menú sin llamar a React ni a la API.
 * Flujo: useMenuEditor entrega el borrador y estos métodos devuelven una copia.
 */
import { itemsDe } from "../../utils/menuUtils";

// Devuelve una lista aunque el menú recibido todavía no esté cargado.
export function menuSeguro(menu) {
  if (Array.isArray(menu)) {
    return menu;
  }
  return [];
}

// Crea un identificador local único para un plato nuevo.
function nuevoId() {
  if (
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }
  return "plato-" + Date.now() + "-" + Math.random();
}

// Cambia los campos de una categoría y conserva las demás.
export function updateCategoryDraft(menu, categoryIndex, changes) {
  const category = menu[categoryIndex];
  if (category === undefined) {
    return menu;
  }
  const next = menu.slice();
  next[categoryIndex] = { ...category, ...changes };
  return next;
}

// Cambia los campos de un plato y conserva los demás.
export function updateItemDraft(menu, categoryIndex, itemIndex, changes) {
  const category = menu[categoryIndex];
  if (category === undefined) {
    return menu;
  }
  const items = itemsDe(category).slice();
  if (items[itemIndex] === undefined) {
    return menu;
  }
  items[itemIndex] = { ...items[itemIndex], ...changes };
  const next = menu.slice();
  next[categoryIndex] = { ...category, items: items };
  return next;
}

// Agrega un plato vacío a una categoría.
export function addItemDraft(menu, categoryIndex) {
  const category = menu[categoryIndex];
  if (category === undefined) {
    return menu;
  }
  const newItem = { id: nuevoId(), nombre: "", descripcion: "", precio: "" };
  const next = menu.slice();
  next[categoryIndex] = {
    ...category,
    items: itemsDe(category).concat(newItem),
  };
  return next;
}

// Quita un plato de una categoría.
export function removeItemDraft(menu, categoryIndex, itemIndex) {
  const category = menu[categoryIndex];
  if (category === undefined) {
    return menu;
  }
  const items = itemsDe(category).slice();
  if (itemIndex < 0 || itemIndex >= items.length) {
    return menu;
  }
  items.splice(itemIndex, 1);
  const next = menu.slice();
  next[categoryIndex] = { ...category, items: items };
  return next;
}

// Agrega una categoría vacía.
export function addCategoryDraft(menu) {
  return menu.concat({ categoria: "", nota_guarnicion: "", items: [] });
}

// Quita una categoría.
export function removeCategoryDraft(menu, categoryIndex) {
  if (categoryIndex < 0 || categoryIndex >= menu.length) {
    return menu;
  }
  const next = menu.slice();
  next.splice(categoryIndex, 1);
  return next;
}
