import { useEffect, useRef, useState } from "react";
import "./LoadingScreen.css";

const SESSION_KEY = "taa_loading:v1";
const FADE_MS = 400;

export default function LoadingScreen() {
  const [visible, setVisible] = useState(() => {
    if (window.location.search.includes("animar=1")) {
      document.documentElement.classList.add("forzar-animacion");
    }
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !window.location.search.includes("animar=1")
    ) {
      sessionStorage.setItem(SESSION_KEY, "1");
      return false;
    }
    return !sessionStorage.getItem(SESSION_KEY);
  });
  const [saliendo, setSaliendo] = useState(false);
  // 1 = el propio arranque de React; se libera en el primer paint.
  const pendientes = useRef(1);
  const saliendoRef = useRef(false);

  useEffect(() => {
    if (!visible) return undefined;

    let fadeTimer;

    function terminar() {
      if (pendientes.current > 0 || saliendoRef.current) return;
      saliendoRef.current = true;
      setSaliendo(true);
      fadeTimer = window.setTimeout(() => {
        sessionStorage.setItem(SESSION_KEY, "1");
        setVisible(false);
      }, FADE_MS);
    }

    function alCargar(event) {
      pendientes.current += event.detail?.inicia ? 1 : -1;
      if (pendientes.current < 0) pendientes.current = 0;
      terminar();
    }

    function saltar() {
      window.clearTimeout(fadeTimer);
      sessionStorage.setItem(SESSION_KEY, "1");
      setVisible(false);
    }

    window.addEventListener("taa:carga", alCargar);
    document.addEventListener("keydown", saltar);

    const frame = requestAnimationFrame(() => {
      pendientes.current -= 1;
      terminar();
    });

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(fadeTimer);
      window.removeEventListener("taa:carga", alCargar);
      document.removeEventListener("keydown", saltar);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`loading-screen${saliendo ? " is-saliendo" : ""}`}
      role="status"
      aria-live="polite"
      onClick={() => {
        sessionStorage.setItem(SESSION_KEY, "1");
        setVisible(false);
      }}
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
