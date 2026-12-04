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

  return (
    <section className="section section--soft" id="menu">
      <div className="container">
        <SectionHeading
          etiqueta="Menú completo"
          title="Toda la carta de la cantina inclusiva"
          description="Precios en pesos argentinos. Consultanos por disponibilidad, platos del día y opciones sin TACC."
        />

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
          {/* Si hay datos, crea una tarjeta por cada categoría del menú. */}
          {!cargando && !error && menu.map((category) => {
            // Obtiene los colores predeterminados para esta categoría.
            const visual = categoriaVisual(category.categoria);

            let claveIcono = category.icono;
            if (claveIcono === null || claveIcono === undefined) {
              claveIcono = "";
            }

            let colorCategoria = category.color;
            if (
              colorCategoria === null ||
              colorCategoria === undefined ||
              colorCategoria === ""
            ) {
              colorCategoria = visual.color;
            }

            // La clave permite a React reconocer la categoría; usa su nombre si no tiene id.
            let claveCategoria = category.id;
            if (claveCategoria === null || claveCategoria === undefined) {
              claveCategoria = category.categoria;
            }

            // El icono y la nota son opcionales y solo aparecen si hay datos para mostrarlos.
            let icono = null;
            if (claveIcono) {
              icono = (
                <span className="menu-category-icono" data-icono={claveIcono}>
                  <IconoCarta clave={claveIcono} />
                </span>
              );
            }

            let nota = null;
            if (category.nota_guarnicion) {
              nota = <p className="menu-category-note">{category.nota_guarnicion}</p>;
            }

            return (
              <article
                className="menu-category"
                key={claveCategoria}
                style={{
                  "--cat-color": colorCategoria,
                  "--cat-fondo": visual.fondo,
                }}
              >
                <div className="menu-category-cabecera">
                  {icono}
                  <div>
                    <h3>{category.categoria}</h3>
                    {nota}
                  </div>
                </div>

                <ul className="menu-items">
                  {category.items.map((item) => {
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
            );
          })}
        </div>
      </div>
    </section>
  );
}
