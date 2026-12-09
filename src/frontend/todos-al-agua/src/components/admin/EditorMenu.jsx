/*
 * Rol: mostrar el editor y conectar sus controles con useMenuEditor.
 * Flujo: recibe el menú, muestra categorías y platos, y delega los cambios al hook.
 */
import { useState } from "react";
import CategorySidebar from "./CategorySidebar";
import DishEditor from "./DishEditor";
import SelectorIcono from "./SelectorIcono";
import useMenuEditor from "./useMenuEditor";
import { categoriaVisual } from "../../ui/menuCategorias";
import { itemsDe } from "../../utils/menuUtils";

// Evita que un campo de texto reciba null o undefined.
function valorOVacio(valor) {
  if (valor === null || valor === undefined) {
    return "";
  }
  return valor;
}

// Construye la pantalla del editor a partir de sus datos y acciones.
export default function EditorMenu({ menu, setMenu }) {
  const editor = useMenuEditor(menu, setMenu);
  const [iconosAbiertos, setIconosAbiertos] = useState(false);

  const selected = editor.selected;
  const selectedIndex = editor.selectedIndex;
  const items = itemsDe(selected);
  // Calcula el total que se muestra en el encabezado.
  let totalItems = 0;
  for (const category of editor.draft) {
    totalItems = totalItems + itemsDe(category).length;
  }

  let nombreCategoria = "";
  let guardado = null;
  if (selected) {
    nombreCategoria = valorOVacio(selected.categoria);
    guardado = {
      icono: selected.icono,
      color: selected.color,
    };
  }
  const visual = categoriaVisual(nombreCategoria, guardado);
  const colorActual = visual.color;

  let textoGuardar = "Guardar cambios";
  if (editor.saving) {
    textoGuardar = "Guardando...";
  }

  // Conecta las acciones de cada plato con las funciones del hook.
  const propsPlatos = {
    items: items,
    onChange: function (index, patch) {
      editor.updateItem(selectedIndex, index, patch);
    },
    onRemove: function (index) {
      editor.removeItem(selectedIndex, index);
    },
  };

  // Muestra los campos de la categoría seleccionada o el estado vacío.
  function renderContenidoCategoria() {
    if (!selected) {
      return (
        <p className="admin-empty">
          Agregá una categoría para empezar a editar.
        </p>
      );
    }

    return (
      <>
        <div className="admin-editor-header">
          <div className="admin-editor-fields">
            <label>
              <span className="admin-field-label">Nombre de la categoría</span>
              <input
                className="admin-input"
                aria-label="Nombre de la categoría"
                value={valorOVacio(selected.categoria)}
                onChange={(e) =>
                  editor.updateCategory(selectedIndex, {
                    categoria: e.target.value,
                  })
                }
              />
            </label>
            <label>
              <span className="admin-field-label">Nota (opcional)</span>
              <input
                className="admin-input admin-input--small"
                aria-label="Nota de la categoría"
                placeholder="Ej: Todo con Fritas, Ensalada o Puré"
                value={valorOVacio(selected.nota_guarnicion)}
                onChange={(e) =>
                  editor.updateCategory(selectedIndex, {
                    nota_guarnicion: e.target.value,
                  })
                }
              />
            </label>
          </div>
          <button
            className="btn btn-danger"
            type="button"
            onClick={() => editor.removeCategory(selectedIndex)}
          >
            Eliminar categoría
          </button>
        </div>

        <div className="admin-icon-picker">
          <span className="admin-field-label">Icon</span>
          <div className="admin-icon-row">
            <label className="admin-color-swatch" title="Color del icono">
              <input
                type="color"
                aria-label="Color del icono"
                value={colorActual}
                onChange={(e) =>
                  editor.updateCategory(selectedIndex, {
                    color: e.target.value,
                  })
                }
              />
              <span style={{ background: colorActual }} aria-hidden="true" />
            </label>

            <SelectorIcono
              icono={valorOVacio(selected.icono)}
              color={colorActual}
              abierto={iconosAbiertos}
              onToggle={() => setIconosAbiertos(!iconosAbiertos)}
              onChangeIcono={(clave) => {
                editor.updateCategory(selectedIndex, { icono: clave });
                setIconosAbiertos(false);
              }}
            />
          </div>
        </div>

        <div className="admin-items-head">
          <h3>
            Platos <span className="admin-count">{items.length}</span>
          </h3>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => editor.addItem(selectedIndex)}
          >
            Agregar plato
          </button>
        </div>

        <DishEditor {...propsPlatos} />
      </>
    );
  }

  // Muestra el aviso de guardado, error o descarte.
  function renderMensaje() {
    if (!editor.message) {
      return null;
    }

    let rol = "status";
    if (editor.message.type === "error") {
      rol = "alert";
    }

    return (
      <div
        className={"admin-toast admin-toast--" + editor.message.type}
        role={rol}
        aria-live="polite"
      >
        {editor.message.text}
      </div>
    );
  }

  return (
    <section className="admin-menu theme-cantina">
      <div className="admin-menu-intro">
        <div>
          <h2 className="admin-panel-title">Editor del menú</h2>
          <p className="admin-panel-copy">
            Elegí una categoría a la izquierda y editá sus platos. Al guardar,
            los cambios se ven en la carta pública de /cantina.
          </p>
        </div>
        <span className="admin-menu-stats">
          <strong>{editor.draft.length}</strong> categorías ·{" "}
          <strong>{totalItems}</strong> platos
        </span>
      </div>

      <div className="admin-readonly-fieldset">
        <div className="admin-menu-grid">
          <CategorySidebar
            categories={editor.draft}
            selectedIndex={selectedIndex}
            scrollRef={editor.categoryScrollRef}
            activeButtonRef={editor.activeButtonRef}
            onSelect={editor.setActiveCategory}
          />

          <div className="admin-category-editor">
            {renderContenidoCategoria()}
          </div>
        </div>

        <div className="admin-actions">
          <button
            className="btn btn-primary"
            type="button"
            onClick={editor.addCategory}
          >
            Agregar categoría
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={editor.handleSave}
            disabled={editor.saving}
          >
            {textoGuardar}
          </button>
          <button
            className="btn"
            type="button"
            onClick={editor.handleDiscard}
            disabled={editor.saving}
          >
            Descartar cambios
          </button>
        </div>
      </div>

      {renderMensaje()}
    </section>
  );
}
