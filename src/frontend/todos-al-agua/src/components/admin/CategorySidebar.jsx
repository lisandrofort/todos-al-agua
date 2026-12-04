export default function CategorySidebar({
  categories,
  selectedIndex,
  scrollRef,
  activeButtonRef,
  onSelect,
}) {
  let listaVacia = null;
  if (categories.length === 0) {
    listaVacia = <p className="admin-empty">Todavía no hay categorías.</p>;
  }

  return (
    <aside className="admin-category-list" aria-label="Categorías del menú">
      <p className="admin-sidebar-label">Categorías</p>

      <div className="admin-category-scroll" ref={scrollRef}>
        {categories.map((category, index) => {
          let clave = category.id;
          if (clave === null || clave === undefined) {
            clave = "categoria-" + index;
          }

          let clase = "admin-category-item";
          let refBoton = null;
          if (index === selectedIndex) {
            clase = "admin-category-item is-active";
            refBoton = activeButtonRef;
          }

          let nombre = "Sin nombre";
          if (category.categoria) {
            nombre = category.categoria;
          }

          let cantidad = 0;
          if (category.items) {
            cantidad = category.items.length;
          }

          return (
            <button
              ref={refBoton}
              className={clase}
              key={clave}
              type="button"
              onClick={() => onSelect(index)}
            >
              <span className="admin-category-name">{nombre}</span>
              <span className="admin-category-count">{cantidad}</span>
            </button>
          );
        })}

        {listaVacia}
      </div>
    </aside>
  );
}
