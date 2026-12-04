import { ICONOS_CARTA } from "../../ui/icons";
import IconoCarta from "../../ui/IconoCarta";

export default function SelectorIcono({
  icono,
  color,
  abierto,
  onToggle,
  onChangeIcono,
}) {
  const entradasIconos = Object.entries(ICONOS_CARTA);

  let grilla = null;
  if (abierto) {
    grilla = (
      <div className="admin-icon-grid" style={{ color: color }}>
        <button
          type="button"
          className={claseSinIcono()}
          onClick={() => onChangeIcono("")}
        >
          <span aria-hidden="true">—</span>
          <small>Sin Icono</small>
        </button>

        {entradasIconos.map(function (par) {
          const clave = par[0];
          const etiqueta = par[1];
          let claseBoton = "";
          if (icono === clave) {
            claseBoton = "is-activo";
          }

          return (
            <button
              key={clave}
              type="button"
              className={claseBoton}
              title={etiqueta}
              onClick={() => onChangeIcono(clave)}
            >
              <IconoCarta clave={clave} />
              <small>{etiqueta}</small>
            </button>
          );
        })}
      </div>
    );
  }

  function renderIconoActual() {
    if (icono) {
      return <IconoCarta clave={icono} />;
    }
    return <span aria-hidden="true">—</span>;
  }

  function claseSinIcono() {
    if (!icono) {
      return "is-activo";
    }
    return "";
  }

  return (
    <div className="admin-icon-select">
      <button
        type="button"
        className="admin-icon-select-button"
        aria-expanded={abierto}
        aria-label="Elegir icono"
        style={{ color: color }}
        onClick={onToggle}
      >
        {renderIconoActual()}
      </button>

      {grilla}
    </div>
  );
}
