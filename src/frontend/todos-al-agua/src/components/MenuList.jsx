import { useEffect, useState } from "react";
import { apiMenu } from "../api/client";
import { formatPrice } from "../utils/formatPrice";
import SectionHeading from "../ui/SectionHeading";
import { categoriaVisual } from "../ui/menuCategorias";
import IconoCarta from "../ui/IconoCarta";
import "./MenuList.css";

function ItemPrice({ item }) {
  if (item.precios) {
    return (
      <span className="menu-item-price menu-item-price--sizes">
        <span>Chica {formatPrice(item.precios.chica)}</span>
        <span>Grande {formatPrice(item.precios.grande)}</span>
      </span>
    );
  }

  return <span className="menu-item-price">{formatPrice(item.precio)}</span>;
}

export default function MenuList() {
  const [menu, setMenu] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;

    apiMenu
      .getAll()
      .then((data) => {
        if (!activo) return;
        setMenu(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (activo) setError(true);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [intento]);

  return (
    <section className="section section--soft" id="menu">
      <div className="container">
        <SectionHeading
          eyebrow="Menú completo"
          title="Toda la carta de la cantina inclusiva"
          description="Precios en pesos argentinos. Consultanos por disponibilidad, platos del día y opciones sin TACC."
        />

        {cargando && (
          <div className="menu-estado" role="status">
            <span className="menu-spinner" aria-hidden="true" />
            <p>Cargando carta…</p>
          </div>
        )}

        {!cargando && error && (
          <div className="menu-estado" role="alert">
            <p>No se pudo cargar la carta. Intentá de nuevo más tarde.</p>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                setCargando(true);
                setError(false);
                setIntento((n) => n + 1);
              }}
            >
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && menu.length === 0 && (
          <div className="menu-estado">
            <p>Todavía no hay platos en la carta.</p>
          </div>
        )}

        {!cargando && !error && menu.length > 0 && (
          <div className="menu-grid">
            {menu.map((category) => {
              const visual = categoriaVisual(category.categoria);
              const claveIcono = category.icono || "";
              return (
                <article
                  className="menu-category"
                  key={category.categoria}
                  style={{
                    "--cat-color": category.color || visual.color,
                    "--cat-fondo": visual.fondo,
                  }}
                >
                  <div className="menu-category-cabecera">
                    {claveIcono && (
                      <span className="menu-category-icono" data-icono={claveIcono}>
                        <IconoCarta clave={claveIcono} />
                      </span>
                    )}
                    <div>
                      <h3>{category.categoria}</h3>

                      {category.nota_guarnicion && (
                        <p className="menu-category-note">
                          {category.nota_guarnicion}
                        </p>
                      )}
                    </div>
                  </div>

                  <ul className="menu-items">
                    {category.items.map((item) => (
                      <li className="menu-item" key={item.nombre}>
                        <div className="menu-item-info">
                          <p className="menu-item-name">{item.nombre}</p>
                          {item.descripcion && (
                            <p className="menu-item-desc">{item.descripcion}</p>
                          )}
                          {item.promocion && (
                            <span className="menu-promo">{item.promocion}</span>
                          )}
                        </div>

                        <ItemPrice item={item} />
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
