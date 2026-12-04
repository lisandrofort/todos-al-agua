import "./SectionHeading.css";

export default function SectionHeading({
  etiqueta,
  title,
  description,
  className = "",
}) {
  let etiquetaElemento = null;
  if (etiqueta) {
    etiquetaElemento = <p className="etiqueta">{etiqueta}</p>;
  }
  let descripcionElemento = null;
  if (description) {
    descripcionElemento = <p className="text-body section-lead">{description}</p>;
  }

  return (
    <div className={["section-heading", className].filter(Boolean).join(" ")}>
      {etiquetaElemento}
      <h2 className="text-subtitle">{title}</h2>
      {descripcionElemento}
    </div>
  );
}
