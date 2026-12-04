import { featuredItems } from "../data/huerta";
import ActivityCard from "../ui/ActivityCard";
import Button from "../ui/Button";
import { Icono } from "../ui/icons";
import "./HuertaHighlights.css";

const highlightIcons = {
  "Vivero y plantines": <Icono nombre="sprout" />,
  "Panificados sin TACC": <Icono nombre="basket" />,
  "Inserción laboral": <Icono nombre="leaf" />,
  "Puntos de venta": <Icono nombre="store" />,
};

export default function HuertaHighlights() {
  return (
    <section className="section huerta-highlights" id="inicio">
      <div className="container">
        <div className="huerta-intro">
          <p className="etiqueta">Huerta · Todos al Agua</p>
          <h1 className="huerta-intro-title">Cultivamos comunidad</h1>
          <p className="huerta-intro-text">
            Vivero, huerta y panificados sin TACC: un proyecto de Todos al Agua
            donde jóvenes y adultos con discapacidad aprenden un oficio, producen
            y venden sus productos en Necochea.
          </p>
          <Button href="#productos" variant="light">
            Ver productos
          </Button>
        </div>

        <div className="huerta-highlight-grid">
          {featuredItems.map((item) => (
            <ActivityCard
              key={item.categoria}
              title={item.title}
              description={item.description}
              tag={item.tag}
              tone={item.tone}
              icon={highlightIcons[item.categoria]}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
