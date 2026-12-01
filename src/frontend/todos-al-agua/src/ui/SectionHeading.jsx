import "./SectionHeading.css";

export default function SectionHeading({
  etiqueta,
  title,
  description,
  className = "",
}) {
  return (
    <div className={["section-heading", className].filter(Boolean).join(" ")}>
      {etiqueta && <p className="etiqueta">{etiqueta}</p>}
      <h2 className="text-subtitle">{title}</h2>
      {description && <p className="text-body section-lead">{description}</p>}
    </div>
  );
}
