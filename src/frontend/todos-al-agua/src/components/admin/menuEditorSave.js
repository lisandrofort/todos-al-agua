/*
 * Rol: validar y guardar el borrador, y actualizar los avisos y el estado del menú.
 * Flujo: useMenuEditor llama guardarMenu; este archivo coordina la API y confirma el resultado.
 */
import { apiMenu } from "../../api/endpoints";
import { clone, normalizeForSave, validateMenu } from "../../utils/menuUtils";

// Comprueba que una categoría tenga un id para actualizarse o eliminarse.
function tieneId(id) {
  if (id === null || id === undefined || id === "") {
    return false;
  }
  return true;
}

// Crea o actualiza una categoría y registra las nuevas para poder deshacerlas.
async function guardarCategoria(category, createdIds) {
  const data = { ...category };
  delete data.id;
  let saved;
  if (tieneId(category.id)) {
    saved = await apiMenu.update(category.id, data);
  } else {
    saved = await apiMenu.create(data);
    if (saved && tieneId(saved.id)) {
      createdIds.push(saved.id);
    }
  }
  if (!saved) {
    if (tieneId(category.id)) {
      throw new Error("Otro usuario borró una categoría. Recargá e intentá de nuevo.");
    }
    throw new Error("El servidor no devolvió la categoría creada.");
  }
  if (!tieneId(saved.id)) {
    throw new Error("El servidor no devolvió el id de una categoría.");
  }
  return saved;
}

// Elimina las categorías que estaban guardadas y ya no aparecen en el borrador.
async function eliminarCategoriasQuitadas(menuOriginal, savedCategories) {
  if (!Array.isArray(menuOriginal)) {
    return;
  }
  for (const original of menuOriginal) {
    if (!tieneId(original.id)) {
      continue;
    }
    let sigueEnMenu = false;
    for (const saved of savedCategories) {
      if (saved.id === original.id) {
        sigueEnMenu = true;
        break;
      }
    }
    if (!sigueEnMenu) {
      await apiMenu.remove(original.id);
    }
  }
}

// Intenta borrar las categorías creadas si falla otra parte del guardado.
async function deshacerCategoriasCreadas(createdIds) {
  for (const id of createdIds) {
    try {
      await apiMenu.remove(id);
    } catch (error) {
      console.warn("No se pudo deshacer la categoría creada con id " + id + ".", error);
    }
  }
}

// Sincroniza las categorías con el servidor y devuelve el menú confirmado.
async function guardarMenuEnServidor(menuOriginal, draft) {
  const createdIds = [];
  const savedCategories = [];
  try {
    const menuToSave = normalizeForSave(draft);
    for (const category of menuToSave) {
      const saved = await guardarCategoria(category, createdIds);
      savedCategories.push(saved);
    }
    await eliminarCategoriasQuitadas(menuOriginal, savedCategories);
    const confirmedMenu = await apiMenu.getAll();
    if (!Array.isArray(confirmedMenu)) {
      throw new Error("El servidor devolvió un menú no válido.");
    }
    return confirmedMenu;
  } catch (error) {
    await deshacerCategoriasCreadas(createdIds);
    throw error;
  }
}

// Valida, guarda y actualiza la pantalla con el resultado del servidor.
export async function guardarMenu(options) {
  const { menu, draft, saving, setSaving, setMenu, setDraft, setMessage } =
    options;
  if (saving) {
    return;
  }
  const error = validateMenu(draft);
  if (error) {
    setMessage({ type: "error", text: error });
    return;
  }
  setSaving(true);
  setMessage({ type: "info", text: "Guardando cambios..." });
  try {
    const confirmedMenu = await guardarMenuEnServidor(menu, draft);
    setMenu(confirmedMenu);
    setDraft(clone(confirmedMenu));
    setMessage({ type: "success", text: "✓ Cambios guardados correctamente" });
  } catch (error) {
    let text = "No se pudo guardar.";
    if (error && error.message) {
      text = "No se pudo guardar: " + error.message;
    }
    setMessage({ type: "error", text: text });
  } finally {
    setSaving(false);
  }
}
