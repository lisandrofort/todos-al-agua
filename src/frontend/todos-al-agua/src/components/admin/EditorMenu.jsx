import { useState } from "react";
import CategorySidebar from "./CategorySidebar";
import DishTable from "./DishTable";
import DishCards from "./DishCards";
import useMenuEditor from "./useMenuEditor";
import { ICONOS_CARTA } from "../../ui/iconosCarta";
import IconoCarta from "../../ui/IconoCarta";
import { categoriaVisual } from "../../ui/menuCategorias";

// El editor real. Se monta cuando el menú ya vino de Firestore (tiene IDs).
export default function EditorMenu({ menu, setMenu, puedeEditar }) {
  const {
    draft,
    selected,
    selectedIndex,
    totalItems,
    message,
    saving,
    categoryScrollRef,
    activeButtonRef,
    setActiveCategory,
    updateCategory,
    updateItem,
    updateSize,
    addItem,
    removeItem,
    addCategory,
    removeCategory,
    handleSave,
    handleDiscard,
    handleReset,
  } = useMenuEditor(menu, setMenu);
  const [iconosAbiertos, setIconosAbiertos] = useState(false);

  const colorActual =
    selected?.color || categoriaVisual(selected?.categoria).color;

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
          <strong>{draft.length}</strong> categorías · <strong>{totalItems}</strong> platos
        </span>
      </div>

      {!puedeEditar && (
        <p className="admin-note">
          Tu cuenta no tiene permiso <code>editar_menu</code>. Podés consultar
          la carta, pero no modificarla.
        </p>
      )}

      <fieldset className="admin-readonly-fieldset" disabled={!puedeEditar}>
        <div className="admin-menu-grid">
          <CategorySidebar
            categories={draft}
            selectedIndex={selectedIndex}
            scrollRef={categoryScrollRef}
            activeButtonRef={activeButtonRef}
            onSelect={setActiveCategory}
          />

          <div className="admin-category-editor">
            {selected ? (
              <>
                <div className="admin-editor-header">
                  <div className="admin-editor-fields">
                    <label>
                      <span className="admin-field-label">Nombre de la categoría</span>
                      <input
                        className="admin-input"
                        aria-label="Nombre de la categoría"
                        value={selected.categoria}
                        onChange={(event) =>
                          updateCategory(selectedIndex, {
                            categoria: event.target.value,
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
                        value={selected.nota_guarnicion ?? ""}
                        onChange={(event) =>
                          updateCategory(selectedIndex, {
                            nota_guarnicion: event.target.value,
                          })
                        }
                      />
                    </label>
                  </div>
                  <button
                    className="btn btn-danger"
                    type="button"
                    onClick={() => removeCategory(selectedIndex)}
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
                        onChange={(event) =>
                          updateCategory(selectedIndex, { color: event.target.value })
                        }
                      />
                      <span style={{ background: colorActual }} aria-hidden="true" />
                    </label>

                    <div className="admin-icon-select">
                      <button
                        type="button"
                        className="admin-icon-select-button"
                        aria-expanded={iconosAbiertos}
                        aria-label="Elegir icono"
                        style={{ color: colorActual }}
                        onClick={() => setIconosAbiertos((abierto) => !abierto)}
                      >
                        {selected.icono ? (
                          <IconoCarta clave={selected.icono} />
                        ) : (
                          <span aria-hidden="true">—</span>
                        )}
                      </button>

                      {iconosAbiertos && (
                        <div className="admin-icon-grid" style={{ color: colorActual }}>
                          <button
                            type="button"
                            className={!selected.icono ? "is-activo" : ""}
                            onClick={() => {
                              updateCategory(selectedIndex, { icono: "" });
                              setIconosAbiertos(false);
                            }}
                          >
                            <span aria-hidden="true">—</span>
                            <small>Sin Icono</small>
                          </button>
                          {ICONOS_CARTA.map((opcion) => (
                            <button
                              key={opcion.clave}
                              type="button"
                              className={
                                selected.icono === opcion.clave ? "is-activo" : ""
                              }
                              title={opcion.etiqueta}
                              onClick={() => {
                                updateCategory(selectedIndex, {
                                  icono: opcion.clave,
                                });
                                setIconosAbiertos(false);
                              }}
                            >
                              <IconoCarta clave={opcion.clave} />
                              <small>{opcion.etiqueta}</small>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="admin-items-head">
                  <h3>
                    Platos <span className="admin-count">{selected.items?.length ?? 0}</span>
                  </h3>
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => addItem(selectedIndex)}
                  >
                    Agregar plato
                  </button>
                </div>

                <DishTable
                  items={selected.items ?? []}
                  onChange={(index, patch) => updateItem(selectedIndex, index, patch)}
                  onSizeChange={(index, size, value) =>
                    updateSize(selectedIndex, index, size, value)
                  }
                  onRemove={(index) => removeItem(selectedIndex, index)}
                />

                <DishCards
                  items={selected.items ?? []}
                  onChange={(index, patch) => updateItem(selectedIndex, index, patch)}
                  onSizeChange={(index, size, value) =>
                    updateSize(selectedIndex, index, size, value)
                  }
                  onRemove={(index) => removeItem(selectedIndex, index)}
                />
              </>
            ) : (
              <p className="admin-empty">
                Agregá una categoría para empezar a editar.
              </p>
            )}
          </div>
        </div>

        <div className="admin-actions">
          <button className="btn btn-primary" type="button" onClick={addCategory}>
            Agregar categoría
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
          <button
            className="btn"
            type="button"
            onClick={handleDiscard}
            disabled={saving}
          >
            Descartar cambios
          </button>
          <button
            className="btn btn-danger"
            type="button"
            onClick={handleReset}
            disabled={saving}
          >
            Restablecer menú original
          </button>
        </div>
      </fieldset>

      {message && (
        <div
          className={`admin-toast admin-toast--${message.type}`}
          role={message.type === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {message.text}
        </div>
      )}
    </section>
  );
}
