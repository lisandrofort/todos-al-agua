import DishFields from "./DishFields";

export default function DishTable({ items, onChange, onRemove }) {
  let filaVacia = null;
  if (!items.length) {
    filaVacia = (
      <tr>
        <td className="admin-empty-row" colSpan={4}>
          Esta categoría todavía no tiene platos.
        </td>
      </tr>
    );
  }

  return (
    <div className="admin-table-wrap admin-items-table-wrap">
      <table className="admin-table admin-items-table">
        <thead>
          <tr>
            <th>Plato</th>
            <th>Descripción / detalle adicional</th>
            <th>Precio</th>
            <th aria-label="Acciones" />
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => {
            let clave = item.id;
            if (clave === null || clave === undefined) {
              clave = "plato-" + index;
            }

            return (
              <tr key={clave}>
                <DishFields
                  item={item}
                  index={index}
                  variant="tabla"
                  onChange={(patch) => onChange(index, patch)}
                >
                  {({ name, desc, price }) => (
                    <>
                      <td>{name}</td>
                      <td>{desc}</td>
                      <td>{price}</td>
                      <td>
                        <button
                          className="admin-icon-btn"
                          type="button"
                          title="Eliminar plato"
                          aria-label={"Eliminar " + item.nombre}
                          onClick={() => onRemove(index)}
                        >
                          ×
                        </button>
                      </td>
                    </>
                  )}
                </DishFields>
              </tr>
            );
          })}

          {filaVacia}
        </tbody>
      </table>
    </div>
  );
}
