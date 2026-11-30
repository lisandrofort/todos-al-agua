import { useEffect } from "react";

// Muestra los .reveal y .letra cuando cruzan el borde inferior de la
// pantalla (5% por encima del borde). Se repite cada vez que entran.
export default function useReveal() {
  useEffect(() => {
    let observer;
    let fallback;
    let iniciado = false;

    function iniciar() {
      if (iniciado) return;
      iniciado = true;
      window.clearTimeout(fallback);
      window.removeEventListener("taa:carga-fin", iniciar);

      const elementos = document.querySelectorAll(".reveal, .letra");

      if (!("IntersectionObserver" in window)) {
        elementos.forEach((el) => el.classList.add("is-visible"));
        return;
      }

      observer = new IntersectionObserver(
        (entradas) => {
          entradas.forEach((entrada) => {
            entrada.target.classList.toggle(
              "is-visible",
              entrada.isIntersecting,
            );
          });
        },
        { root: null, rootMargin: "0px 0px -5% 0px", threshold: 0 },
      );

      elementos.forEach((el) => observer.observe(el));
    }

    // Si hay pantalla de carga, esperamos a que termine para animar el hero.
    if (document.querySelector(".loading-screen")) {
      window.addEventListener("taa:carga-fin", iniciar);
      fallback = window.setTimeout(iniciar, 2000);
    } else {
      iniciar();
    }

    return () => {
      window.clearTimeout(fallback);
      window.removeEventListener("taa:carga-fin", iniciar);
      observer?.disconnect();
    };
  }, []);
}
