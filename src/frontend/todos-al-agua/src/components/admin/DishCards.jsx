import DishFields from "./DishFields";

export default function DishCards({ items, onChange, onRemove }) {
  if (!items.length) {
    return <p className="admin-empty">Esta categoría todavía no tiene platos.</p>;
  }

  return (
    <div className="admin-dish-cards">
      {items.map((item, index) => {
        let clave = item.id;
        if (clave === null || clave === undefined) {
          clave = "plato-" + index;
        }

        return (
          <article className="admin-dish-card" key={clave}>
            <DishFields
              item={item}
              index={index}
              variant="tarjeta"
              withLabels
              onChange={(patch) => onChange(index, patch)}
            >
              {({ name, desc, price }) => (
                <>
                  <div className="admin-dish-card-head">
                    {name}
                    <button
                      className="admin-icon-btn"
                      type="button"
                      title="Eliminar plato"
                      aria-label={"Eliminar " + item.nombre}
                      onClick={() => onRemove(index)}
                    >
                      ×
                    </button>
                  </div>
                  {desc}
                  <div className="admin-dish-card-price">{price}</div>
                </>
              )}
            </DishFields>
          </article>
        );
      })}
    </div>
  );
}
