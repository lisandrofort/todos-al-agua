import { useCallback, useEffect, useRef, useState } from "react";
import "./LoadingScreen.css";

const ANIMACION_MS = 1200;
const FADE_MS = 400;

export default function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [saliendo, setSaliendo] = useState(false);
  const temporizadores = useRef([]);

  const cerrar = useCallback(() => {
    temporizadores.current.forEach(clearTimeout);
    setVisible(false);
    window.dispatchEvent(new Event("taa:carga-fin"));
  }, []);

  useEffect(() => {
    temporizadores.current = [
      setTimeout(() => setSaliendo(true), ANIMACION_MS),
      setTimeout(cerrar, ANIMACION_MS + FADE_MS),
    ];

    document.addEventListener("keydown", cerrar);

    return () => {
      temporizadores.current.forEach(clearTimeout);
      document.removeEventListener("keydown", cerrar);
    };
  }, [cerrar]);

  if (!visible) return null;

  let clase = "loading-screen";
  if (saliendo) {
    clase = "loading-screen is-saliendo";
  }

  return (
    <div
      className={clase}
      role="status"
      aria-live="polite"
      onClick={cerrar}
    >
      <div className="loading-contenido">
        <img
          className="loading-logo"
          src="/asociacion-civil-todos-al-agua-transparente.png"
          alt=""
          width="432"
          height="260"
        />
        <p className="loading-marca">Todos al Agua · Necochea</p>
        <div className="loading-linea" aria-hidden="true">
          <span />
        </div>
        <span className="loading-sr">Cargando…</span>
      </div>
    </div>
  );
}
