import { useState } from "react";
import { formatPrice } from "../utils/formatPrice";
import SectionHeading from "../ui/SectionHeading";
import { categoriaVisual } from "../ui/menuCategorias";
import IconoCarta from "../ui/IconoCarta";
import { useMenuState } from "../menu/useMenu";
import "./MenuList.css";

// Muestra el precio del plato con el formato usado en la carta.
function ItemPrice({ item }) {
  return <span className="menu-item-price">{formatPrice(item.precio)}</span>;
}

export default function MenuList() {
  // El hook carga la carta y también informa si sigue cargando o si ocurrió un error.
  const { menu, cargando, error } = useMenuState();
  const [indiceCategoria, setIndiceCategoria] = useState(0);

  // Si la lista cambia y el índice ya no existe, vuelve a la primera categoría.
  let indiceVisible = indiceCategoria;
  if (indiceVisible >= menu.length) {
    indiceVisible = 0;
  }

  const menuCargado = !cargando && !error && menu.length > 0;
  const categoriaActual = menu[indiceVisible];
  let visualActual = null;
  if (categoriaActual) {
    visualActual = categoriaVisual(categoriaActual.categoria, categoriaActual);
  }

  return (
    <section className="section section--soft" id="menu">
      <div className="container">
        <SectionHeading
          etiqueta="Menú completo"
          title="Toda la carta de la cantina inclusiva"
          description="Precios en pesos argentinos. Consultanos por disponibilidad, platos del día y opciones sin TACC."
        />

        {menuCargado && (
          <div className="menu-carta">
            {/* El encabezado indica qué categoría está seleccionada. */}
            <div
              className="menu-category-cabecera"
              style={{
                "--cat-color": visualActual.color,
                "--cat-fondo": visualActual.fondo,
              }}
            >
              <span className="menu-category-icono">
                <IconoCarta clave={visualActual.clave} />
              </span>
              <div>
                <h3>{categoriaActual.categoria}</h3>
                {categoriaActual.nota_guarnicion && (
                  <p className="menu-category-note">
                    {categoriaActual.nota_guarnicion}
                  </p>
                )}
              </div>
            </div>

            {/* Cada botón selecciona qué categoría de platos se muestra. */}
            <div className="menu-category-tabs" role="group" aria-label="Categorías de la carta">
              {menu.map((category, indice) => {
                const visual = categoriaVisual(category.categoria, category);
                let claveCategoria = category.id;
                if (claveCategoria === null || claveCategoria === undefined) {
                  claveCategoria = category.categoria;
                }

                let claseBoton = "menu-category-tab";
                if (indice === indiceVisible) {
                  claseBoton += " is-active";
                }

                return (
                  <button
                    className={claseBoton}
                    type="button"
                    key={claveCategoria}
                    aria-label={category.categoria}
                    aria-pressed={indice === indiceVisible}
                    style={{
                      "--tab-color": visual.color,
                      "--tab-fondo": visual.fondo,
                    }}
                    onClick={() => setIndiceCategoria(indice)}
                  >
                    <IconoCarta clave={visual.clave} />
                  </button>
                );
              })}
            </div>

            <div className="menu-grid menu-grid--selected">
              {/* Muestra únicamente la categoría que el visitante seleccionó. */}
              <article className="menu-category">
                <ul className="menu-items">
                  {categoriaActual.items.map((item) => {
                    // Usa el id del plato como clave; si falta, usa su nombre.
                    let claveItem = item.id;
                    if (claveItem === null || claveItem === undefined) {
                      claveItem = item.nombre;
                    }

                    // La descripción y la promoción solo se muestran si existen.
                    let descripcion = null;
                    if (item.descripcion) {
                      descripcion = <p className="menu-item-desc">{item.descripcion}</p>;
                    }
                    let detalleAdicional = null;
                    if (item.promocion) {
                      detalleAdicional = (
                        <span className="menu-item-detail">{item.promocion}</span>
                      );
                    }

                    return (
                      <li className="menu-item" key={claveItem}>
                        <div className="menu-item-info">
                          <p className="menu-item-name">{item.nombre}</p>
                          {descripcion}
                          {detalleAdicional}
                        </div>

                        <ItemPrice item={item} />
                      </li>
                    );
                  })}
                </ul>
              </article>
            </div>
          </div>
        )}

        {!menuCargado && (
          <div className="menu-grid">
            {/* Mientras espera la respuesta, se muestra el indicador de carga. */}
            {cargando && (
              <div className="menu-loading" role="status" aria-live="polite">
                <span className="menu-loading-spinner" aria-hidden="true" />
                <span>Cargando el menú...</span>
              </div>
            )}
            {/* Si la carga falla, se muestra el error en lugar de la carta. */}
            {!cargando && error && (
              <p className="menu-error" role="alert">
                {error}
              </p>
            )}
            {/* Una respuesta correcta también puede traer una carta sin categorías. */}
            {!cargando && !error && menu.length === 0 && (
              <p className="menu-empty">La carta no tiene categorías por el momento.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
