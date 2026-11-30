// Separa un texto en letras para que aparezcan una después de otra.
export default function PalabraAnimada({ texto }) {
  return [...texto].map((letra, i) => (
    <span
      className="letra"
      key={i}
      style={{ transitionDelay: `${i * 0.04}s` }}
    >
      {letra === " " ? "\u00a0" : letra}
    </span>
  ));
}
