import { useEffect, useState } from "react";
import "./LoadingScreen.css";

const ANIMACION_MS = 1200;
const FADE_MS = 400;

export default function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [saliendo, setSaliendo] = useState(false);

  useEffect(() => {
    const finAnimacion = setTimeout(() => {
      setSaliendo(true);
    }, ANIMACION_MS);

    const finFade = setTimeout(() => {
      setVisible(false);
    }, ANIMACION_MS + FADE_MS);

    function saltar() {
      clearTimeout(finAnimacion);
      clearTimeout(finFade);
      setVisible(false);
    }

    document.addEventListener("keydown", saltar);

    return () => {
      clearTimeout(finAnimacion);
      clearTimeout(finFade);
      document.removeEventListener("keydown", saltar);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`loading-screen${saliendo ? " is-saliendo" : ""}`}
      role="status"
      aria-live="polite"
      onClick={() => setVisible(false)}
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
