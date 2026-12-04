function valorOVacio(value) {
  if (value === null || value === undefined) {
    return "";
  }
  return value;
}

export default function DishFields({
  item,
  index,
  onChange,
  withLabels = false,
  variant = "editor",
  children,
}) {
  let variante = "tabla";
  if (variant === "tarjeta") {
    variante = "tarjeta";
  }

  const name = (
    <input
      className="admin-input admin-input--small"
      aria-label={"Nombre del plato " + (index + 1) + " (" + variante + ")"}
      placeholder="Nombre del plato"
      value={item.nombre}
      onChange={(event) => onChange({ nombre: event.target.value })}
    />
  );

  const descriptionInput = (
    <input
      className="admin-input admin-input--small"
      aria-label={"Descripción de " + item.nombre + " (" + variante + ")"}
      placeholder="Descripción"
      value={valorOVacio(item.descripcion)}
      onChange={(event) => onChange({ descripcion: event.target.value })}
    />
  );

  const detailInput = (
    <input
      className="admin-input admin-input--small"
      aria-label={"Detalle adicional de " + item.nombre + " (" + variante + ")"}
      placeholder="Detalle adicional (opcional)"
      value={valorOVacio(item.promocion)}
      onChange={(event) => onChange({ promocion: event.target.value })}
    />
  );

  let desc;
  if (withLabels) {
    desc = (
      <>
        <label className="admin-dish-card-field">
          <span className="admin-field-label">Descripción</span>
          {descriptionInput}
        </label>
        <label className="admin-dish-card-field">
          <span className="admin-field-label">Detalle adicional (opcional)</span>
          {detailInput}
        </label>
      </>
    );
  } else {
    desc = (
      <>
        {descriptionInput}
        {detailInput}
      </>
    );
  }

  const singlePrice = (
    <input
      className="admin-input admin-input--small"
      type="number"
      min="0"
      aria-label={"Precio de " + item.nombre + " (" + variante + ")"}
      value={valorOVacio(item.precio)}
      onChange={(event) => onChange({ precio: event.target.value })}
    />
  );

  let price;
  if (withLabels) {
    price = (
      <label>
        <span className="admin-field-label">Precio</span>
        {singlePrice}
      </label>
    );
  } else {
    price = singlePrice;
  }

  return children({ name: name, desc: desc, price: price });
}
