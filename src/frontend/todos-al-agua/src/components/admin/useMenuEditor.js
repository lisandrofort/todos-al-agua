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
      const draftActualizado = current.slice();
      const category = draftActualizado[index];
      if (category === undefined) {
        return current;
      }

      draftActualizado[index] = { ...category, ...patch };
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

  // Valida el borrador, guarda sus categorías y actualiza la pantalla con la respuesta.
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
      const menuListoParaGuardar = normalizeForSave(draft);
      const categoriasGuardadas = [];

      // Guarda cada categoría: las que tienen id se actualizan; las demás se crean.
      for (const category of menuListoParaGuardar) {
        const data = { ...category };
        delete data.id;

        let guardada;
        if (tieneId(category.id)) {
          guardada = await apiMenu.update(category.id, data);
        } else {
          guardada = await apiMenu.create(data);
          if (guardada && tieneId(guardada.id)) {
            creadas.push(guardada.id);
          }
        }

        if (guardada === null || guardada === undefined) {
          throw new Error(
            "Otro usuario borró una categoría. Recargá el editor e intentá de nuevo.",
          );
        }
        if (!tieneId(guardada.id)) {
          throw new Error("El servidor no devolvió el id de una categoría.");
        }
        categoriasGuardadas.push(guardada);
      }

      // Compara el borrador con el menú confirmado que llegó por props.
      for (const categoryOriginal of menuSeguro(menu)) {
        if (!tieneId(categoryOriginal.id)) {
          continue;
        }

        let sigueEnElMenu = false;
        for (const categoryGuardada of categoriasGuardadas) {
          if (categoryGuardada.id === categoryOriginal.id) {
            sigueEnElMenu = true;
            break;
          }
        }
        if (!sigueEnElMenu) {
          await apiMenu.remove(categoryOriginal.id);
        }
      }

      // Vuelve a leer el menú para mostrar exactamente lo que guardó el servidor.
      const confirmadas = await apiMenu.getAll();
      if (!Array.isArray(confirmadas)) {
        throw new Error("El servidor devolvió un menú no válido.");
      }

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

  // Descarta lo editado y vuelve al menú original.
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
