import { useEffect, useRef, useState } from "react";
import "./LoadingScreen.css";

const SESSION_KEY = "taa_loading:v1";
const MIN_VISIBLE_MS = 600;
const FADE_MS = 350;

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
  const inicioRef = useRef(0);

  useEffect(() => {
    if (!visible) return undefined;

    inicioRef.current = performance.now();
    let fadeTimer;
    let verificarTimer;

    function terminar() {
      if (pendientes.current > 0 || saliendoRef.current) return;

      // Mínimo breve para que se vea la animación; nunca espera de más
      // si las peticiones ya terminaron antes.
      const restante = MIN_VISIBLE_MS - (performance.now() - inicioRef.current);
      if (restante > 0) {
        verificarTimer = window.setTimeout(terminar, restante);
        return;
      }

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
      window.clearTimeout(verificarTimer);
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
      window.clearTimeout(verificarTimer);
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
