import { useEffect } from "react";

// Se llama una vez por página. Muestra cada .reveal cuando cruza
// el borde inferior de la pantalla (5% por encima del borde).
export default function useReveal() {
  useEffect(() => {
    const elementos = document.querySelectorAll(".reveal:not(.is-visible)");

    // Sin soporte o con movimiento reducido: se muestran sin animar.
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      elementos.forEach((el) => el.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("is-visible");
          observer.unobserve(entrada.target);
        });
      },
      { root: null, rootMargin: "0px 0px -5% 0px", threshold: 0 },
    );

    elementos.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}
