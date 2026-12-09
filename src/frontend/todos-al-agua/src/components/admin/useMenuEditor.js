/*
 * Rol: mantener el borrador y conectar los botones del editor con sus acciones.
 * Flujo: EditorMenu -> este hook -> menuEditorActions.js o menuEditorSave.js.
 */
import { useEffect, useRef, useState } from "react";
import { clone } from "../../utils/menuUtils";
import {
  addCategoryDraft,
  addItemDraft,
  menuSeguro,
  removeCategoryDraft,
  removeItemDraft,
  updateCategoryDraft,
  updateItemDraft,
} from "./menuEditorActions";
import { guardarMenu } from "./menuEditorSave";
// Administra el estado y devuelve los datos y acciones para EditorMenu.
export default function useMenuEditor(menu, setMenu) {
  const [draft, setDraft] = useState(() => clone(menuSeguro(menu)));
  const [activeCategory, setActiveCategory] = useState(0);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const categoryScrollRef = useRef(null);
  const activeButtonRef = useRef(null);
  const selectedIndex = Math.min(activeCategory, draft.length - 1);
  const selected = selectedIndex < 0 ? null : draft[selectedIndex];
  // Mantiene visible el botón de la categoría seleccionada.
  useEffect(() => {
    const button = activeButtonRef.current;
    if (button && typeof button.scrollIntoView === "function") {
      button.scrollIntoView({ block: "nearest", inline: "center" });
    }
  }, [selectedIndex]);
  // Oculta el aviso unos segundos después de mostrarlo.
  useEffect(() => {
    if (!message) {
      return;
    }
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);
  // Actualiza los campos de una categoría.
  function updateCategory(index, changes) {
    setDraft((current) => updateCategoryDraft(current, index, changes));
  }
  // Actualiza los campos de un plato.
  function updateItem(categoryIndex, itemIndex, changes) {
    setDraft((current) =>
      updateItemDraft(current, categoryIndex, itemIndex, changes),
    );
  }
  // Agrega un plato vacío a una categoría.
  function addItem(categoryIndex) {
    setDraft((current) => addItemDraft(current, categoryIndex));
  }
  // Quita un plato de una categoría.
  function removeItem(categoryIndex, itemIndex) {
    setDraft((current) => removeItemDraft(current, categoryIndex, itemIndex));
  }
  // Agrega una categoría vacía y la selecciona.
  function addCategory() {
    setActiveCategory(draft.length);
    setDraft((current) => addCategoryDraft(current));
  }
  // Quita una categoría y ajusta la selección.
  function removeCategory(index) {
    if (index <= activeCategory) {
      setActiveCategory(Math.max(activeCategory - 1, 0));
    }
    setDraft((current) => removeCategoryDraft(current, index));
  }
  // Delega la validación y el guardado al archivo encargado de la API.
  function handleSave() {
    return guardarMenu({
      menu, draft, saving, setSaving,
      setMenu, setDraft, setMessage,
    });
  }
  // Descarta el borrador y vuelve al menú original.
  function handleDiscard() {
    setDraft(clone(menuSeguro(menu)));
    setMessage({ type: "info", text: "Cambios descartados" });
  }
  return {
    draft, selected, selectedIndex, message, saving, categoryScrollRef,
    activeButtonRef, setActiveCategory, updateCategory, updateItem,
    addItem, removeItem, addCategory, removeCategory,
    handleSave, handleDiscard,
  };
}
