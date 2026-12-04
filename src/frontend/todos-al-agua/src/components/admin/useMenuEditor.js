import { useEffect, useRef, useState } from "react";
import { apiMenu } from "../../api/client";
import { clone, itemsDe, normalizeForSave, validateMenu } from "../../utils/menuUtils";

// Asegura que el editor siempre trabaje con una lista.
function menuSeguro(menu) {
  if (Array.isArray(menu)) {
    return menu;
  }
  return [];
}

// Comprueba que una categoría tenga un id que se pueda enviar al servidor.
function tieneId(valor) {
  if (valor === null || valor === undefined || valor === "") {
    return false;
  }
  return true;
}

// Guarda los ids actuales para saber qué categorías se eliminaron al guardar.
function idsDe(menu) {
  const ids = new Set();
  for (const categoria of menuSeguro(menu)) {
    if (tieneId(categoria.id)) {
      ids.add(categoria.id);
    }
  }
  return ids;
}

// Genera un id para un plato nuevo, incluso en navegadores sin randomUUID.
function nuevoId() {
  const crypto = globalThis.crypto;
  if (
    crypto !== null &&
    crypto !== undefined &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return "plato-" + Date.now();
}

// Reúne los datos del borrador y las acciones para editar y guardar el menú.
export default function useMenuEditor(menu, setMenu) {
  const [draft, setDraft] = useState(() => clone(menuSeguro(menu)));
  const [activeCategory, setActiveCategory] = useState(0);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const idsOriginales = useRef(idsDe(menu));
  const categoryScrollRef = useRef(null);
  const activeButtonRef = useRef(null);

  let selectedIndex = -1;
  if (draft.length) {
    selectedIndex = Math.min(activeCategory, draft.length - 1);
  }
  let selected = null;
  if (selectedIndex >= 0) {
    selected = draft[selectedIndex];
  }
  let totalItems = 0;
  for (const category of draft) {
    totalItems = totalItems + itemsDe(category).length;
  }

  useEffect(() => {
    const boton = activeButtonRef.current;
    if (
      boton !== null &&
      boton !== undefined &&
      typeof boton.scrollIntoView === "function"
    ) {
      boton.scrollIntoView({ block: "nearest", inline: "center" });
    }
  }, [selectedIndex]);

  useEffect(() => {
    if (message === null || message === undefined) {
      return undefined;
    }
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  // Actualiza los campos de una categoría sin modificar el estado anterior.
  function updateCategory(index, patch) {
    setDraft(function (current) {
      const category = current[index];
      if (category === undefined) {
        return current;
      }

      const categoryActualizada = { ...category, ...patch };
      const draftActualizado = current.slice();
      draftActualizado[index] = categoryActualizada;
      return draftActualizado;
    });
  }

  // Actualiza un plato dentro de la categoría indicada.
  function updateItem(categoryIndex, itemIndex, patch) {
    setDraft(function (current) {
      const category = current[categoryIndex];
      if (category === undefined) {
        return current;
      }

      const itemsActualizados = itemsDe(category).slice();
      const item = itemsActualizados[itemIndex];
      if (item === undefined) {
        return current;
      }

      itemsActualizados[itemIndex] = { ...item, ...patch };
      const categoryActualizada = {
        ...category,
        items: itemsActualizados,
      };
      const draftActualizado = current.slice();
      draftActualizado[categoryIndex] = categoryActualizada;
      return draftActualizado;
    });
  }

  // Agrega un plato vacío a la categoría elegida.
  function addItem(categoryIndex) {
    const nuevo = {
      id: nuevoId(),
      nombre: "",
      descripcion: "",
      precio: "",
    };

    setDraft(function (current) {
      const category = current[categoryIndex];
      if (category === undefined) {
        return current;
      }

      const categoryActualizada = {
        ...category,
        items: itemsDe(category).concat(nuevo),
      };
      const draftActualizado = current.slice();
      draftActualizado[categoryIndex] = categoryActualizada;

      return draftActualizado;
    });
  }

  // Elimina un plato de la categoría elegida.
  function removeItem(categoryIndex, itemIndex) {
    setDraft(function (current) {
      const category = current[categoryIndex];
      if (category === undefined) {
        return current;
      }

      const itemsActualizados = [];
      const items = itemsDe(category);
      for (let index = 0; index < items.length; index = index + 1) {
        if (index !== itemIndex) {
          itemsActualizados.push(items[index]);
        }
      }

      const categoryActualizada = {
        ...category,
        items: itemsActualizados,
      };
      const draftActualizado = current.slice();
      draftActualizado[categoryIndex] = categoryActualizada;
      return draftActualizado;
    });
  }

  // Crea una categoría vacía y la deja seleccionada para empezar a editarla.
  function addCategory() {
    setActiveCategory(draft.length);
    setDraft(function (current) {
      const draftActualizado = current.slice();
      draftActualizado.push({
        categoria: "",
        nota_guarnicion: "",
        items: [],
      });
      return draftActualizado;
    });
  }

  // Elimina una categoría y ajusta el índice de la categoría seleccionada.
  function removeCategory(index) {
    let nuevoIndice = activeCategory;
    if (index <= activeCategory) {
      nuevoIndice = activeCategory - 1;
    }
    if (nuevoIndice < 0) {
      nuevoIndice = 0;
    }
    setActiveCategory(nuevoIndice);
    setDraft(function (current) {
      const draftActualizado = [];
      for (let currentIndex = 0; currentIndex < current.length; currentIndex += 1) {
        if (currentIndex !== index) {
          draftActualizado.push(current[currentIndex]);
        }
      }
      return draftActualizado;
    });
  }

  // Valida y guarda categorías, elimina las quitadas y confirma lo que respondió el servidor.
  async function handleSave() {
    if (saving) {
      return;
    }

    const creadas = [];

    try {
      // 1. No enviamos datos inválidos.
      const error = validateMenu(draft);
      if (error) {
        setMessage({ type: "error", text: error });
        return;
      }

      setSaving(true);
      setMessage({ type: "info", text: "Guardando cambios..." });
      const next = normalizeForSave(draft);
      const guardadas = [];

      // 2. Crea categorías nuevas y actualiza las que ya tienen id.
      for (const category of next) {
        const data = { ...category };
        delete data.id;

        let guardada = null;
        if (tieneId(category.id)) {
          guardada = await apiMenu.update(category.id, data);
        } else {
          guardada = await apiMenu.create(data);
          if (
            guardada !== null &&
            guardada !== undefined &&
            tieneId(guardada.id)
          ) {
            creadas.push(guardada.id);
          }
        }

        // update() puede devolver null si otro usuario borró la categoría.
        if (guardada === null || guardada === undefined) {
          throw new Error(
            "Otro usuario borró una categoría mientras se guardaba. Recargá la página e intentá de nuevo.",
          );
        }
        if (!tieneId(guardada.id)) {
          throw new Error(
            "El servidor no devolvió el id de una categoría guardada.",
          );
        }
        guardadas.push(guardada);
      }

      const idsGuardados = new Set();
      for (const guardada of guardadas) {
        idsGuardados.add(guardada.id);
      }
      for (const id of idsOriginales.current) {
        if (!idsGuardados.has(id)) {
          await apiMenu.remove(id);
        }
      }

      // 3. Lee el menú de nuevo para confirmar los cambios del servidor.
      const confirmadas = await apiMenu.getAll();
      if (!Array.isArray(confirmadas)) {
        throw new Error("El servidor no devolvió el menú guardado");
      }
      const porId = new Map();
      for (const categoria of confirmadas) {
        porId.set(categoria.id, categoria);
      }

      const sinIcono = [];
      const sinColor = [];
      for (let index = 0; index < next.length; index = index + 1) {
        const esperada = next[index];
        const guardada = porId.get(guardadas[index].id);
        if (guardada === null || guardada === undefined) {
          continue;
        }

        let iconoGuardado = guardada.icono;
        if (iconoGuardado === null || iconoGuardado === undefined) {
          iconoGuardado = "";
        }
        let iconoEsperado = esperada.icono;
        if (iconoEsperado === null || iconoEsperado === undefined) {
          iconoEsperado = "";
        }
        if (iconoGuardado !== iconoEsperado) {
          sinIcono.push(esperada);
        }

        let colorGuardado = guardada.color;
        if (colorGuardado === null || colorGuardado === undefined) {
          colorGuardado = "";
        }
        let colorEsperado = esperada.color;
        if (colorEsperado === null || colorEsperado === undefined) {
          colorEsperado = "";
        }
        if (colorGuardado !== colorEsperado) {
          sinColor.push(esperada);
        }
      }
      if (sinIcono.length || sinColor.length) {
        const partes = [];
        if (sinIcono.length) {
          partes.push("el icono de " + sinIcono.length + " categoría(s)");
        }
        if (sinColor.length) {
          partes.push("el color de " + sinColor.length + " categoría(s)");
        }
        throw new Error(
          "El servidor no guardó " +
            partes.join(" y ") +
            ". Verificá que el backend esté actualizado.",
        );
      }

      // 4. Actualiza la pantalla solo después de confirmar el guardado.
      idsOriginales.current = idsDe(confirmadas);
      setMenu(confirmadas);
      setDraft(clone(confirmadas));
      setMessage({
        type: "success",
        text: "✓ Cambios guardados correctamente",
      });
    } catch (e) {
      // Si falló el guardado, intenta borrar las categorías nuevas de este intento.
      for (const id of creadas) {
        try {
          await apiMenu.remove(id);
        } catch (errorBorrado) {
          console.warn(
            "No se pudo deshacer la categoría creada con id " + id + ".",
            errorBorrado,
          );
        }
      }
      let texto = "No se pudo guardar.";
      if (e !== null && e !== undefined && e.message) {
        texto = "No se pudo guardar: " + e.message;
      }
      setMessage({ type: "error", text: texto });
    } finally {
      setSaving(false);
    }
  }

  // Descarta el borrador y vuelve a los datos que recibió el editor.
  function handleDiscard() {
    setDraft(clone(menuSeguro(menu)));
    setMessage({ type: "info", text: "Cambios descartados" });
  }

  return {
    draft: draft,
    selected: selected,
    selectedIndex: selectedIndex,
    totalItems: totalItems,
    message: message,
    saving: saving,
    categoryScrollRef: categoryScrollRef,
    activeButtonRef: activeButtonRef,
    setActiveCategory: setActiveCategory,
    updateCategory: updateCategory,
    updateItem: updateItem,
    addItem: addItem,
    removeItem: removeItem,
    addCategory: addCategory,
    removeCategory: removeCategory,
    handleSave: handleSave,
    handleDiscard: handleDiscard,
  };
}
