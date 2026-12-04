import { useEffect, useRef } from "react";
import { useAuth } from "../auth/AuthContext";
import "./SessionWarning.css";

function formatearTiempo(segundos) {
  const total = Math.max(0, segundos);
  const minutos = Math.floor(total / 60);
  const seg = total % 60;
  return `${minutos}:${String(seg).padStart(2, "0")}`;
}

export default function SessionWarning() {
  const {
    showSessionWarning,
    segundosRestantes,
    extendSession,
    logout,
  } = useAuth();
  const dialogRef = useRef(null);
  const primaryRef = useRef(null);

  useEffect(() => {
    if (!showSessionWarning) return undefined;

    if (primaryRef.current) {
      primaryRef.current.focus();
    }

    function alPresionar(event) {
      if (event.key === "Escape") {
        logout();
        return;
      }
      if (event.key !== "Tab") return;

      const dialogo = dialogRef.current;
      if (dialogo === null || dialogo === undefined) return;

      const botones = dialogo.querySelectorAll("button");
      if (botones.length === 0) return;

      const primero = botones[0];
      const ultimo = botones[botones.length - 1];

      if (event.shiftKey && document.activeElement === primero) {
        event.preventDefault();
        ultimo.focus();
      } else if (!event.shiftKey && document.activeElement === ultimo) {
        event.preventDefault();
        primero.focus();
      }
    }

    document.addEventListener("keydown", alPresionar);
    return () => document.removeEventListener("keydown", alPresionar);
  }, [showSessionWarning, logout]);

  // El pointerdown dentro del diálogo no debe llegar al cronómetro de la
  // sesión: si lo hiciera, el modal se cerraría antes del click del botón.
  function alHacerPointerDown(event) {
    event.stopPropagation();
  }

  let anchoProgreso = segundosRestantes;
  if (anchoProgreso < 0) {
    anchoProgreso = 0;
  }
  if (anchoProgreso > 100) {
    anchoProgreso = 100;
  }

  if (!showSessionWarning) return null;

  return (
    <div className="session-warning-overlay">
      <section
        ref={dialogRef}
        className="session-warning"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-warning-title"
        aria-describedby="session-warning-description"
        onPointerDown={alHacerPointerDown}
      >
        <span className="session-warning-icon" aria-hidden="true">⏱</span>
        <h2 id="session-warning-title">¿Seguís ahí?</h2>
        <p id="session-warning-description">
          Tu sesión se cierra por inactividad en unos segundos.
        </p>
        <p className="session-warning-timer" role="timer" aria-live="off">
          Se cierra en <strong>{formatearTiempo(segundosRestantes)}</strong>
        </p>
        <div className="session-warning-progress" aria-hidden="true">
          <span style={{ width: anchoProgreso + "%" }} />
        </div>
        <div className="session-warning-actions">
          <button
            ref={primaryRef}
            className="session-warning-btn session-warning-btn-primary"
            type="button"
            onClick={extendSession}
          >
            Seguir conectado
          </button>
          <button
            className="session-warning-btn session-warning-btn-secondary"
            type="button"
            onClick={logout}
          >
            Cerrar sesión
          </button>
        </div>
      </section>
    </div>
  );
}
