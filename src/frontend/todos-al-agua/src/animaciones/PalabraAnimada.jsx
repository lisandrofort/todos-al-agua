// Separa un texto en letras para que aparezcan una después de otra.
// Cada palabra queda junta: puede pasar de línea, pero no se corta una letra.
export default function PalabraAnimada({ texto }) {
  const palabras = texto.split(" ");
  let indice = 0;

  return palabras.map((palabra, palabraIndex) => {
    let separador = "";
    if (palabraIndex > 0) {
      separador = " ";
    }

    return (
      <span key={palabraIndex}>
        {separador}
        <span className="palabra-animada">
          {[...palabra].map((letra) => {
            const actual = indice++;
            return (
              <span
                className="letra"
                key={actual}
                style={{ transitionDelay: `${actual * 0.04}s` }}
              >
                {letra}
              </span>
            );
          })}
        </span>
      </span>
    );
  });
}
