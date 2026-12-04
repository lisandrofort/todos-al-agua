import ContactDetails from "../ui/ContactDetails";
import ContactForm from "./ContactForm";
import "./Contact.css";

const contactItems = [
  {
    icono: "pin",
    label: "Ubicación",
    value: "Calle 14 Nº 2949, El Samaritano",
  },
  {
    icono: "mail",
    label: "Consultas",
    value: "hola@todosalagua.com.ar",
  },
  {
    icono: "clock",
    label: "Respuesta",
    value: "Dentro de las 48 hs",
  },
];

export default function HuertaContact() {
  return (
    <section className="section contact-section" id="contacto">
      <div className="container">
        <div className="contact-card">
          <div className="contact-copy">
            <p className="etiqueta">Contacto</p>
            <h2 className="text-subtitle contact-title">
              ¿Querés visitar la huerta o hacer una consulta?
            </h2>
            <p className="text-body contact-text">
              Escribinos o llamanos para consultar por plantines, semillas y
              panificados sin TACC, o para acercarte al vivero del proyecto
              Flor de Pan.
            </p>
          </div>

          <ContactDetails
            items={contactItems}
            note="Pedidos y consultas: 2262-50-9574. El vivero abre los viernes de 10:00 a 12:00."
          >
            <ContactForm label="Hacer una consulta" />
          </ContactDetails>
        </div>
      </div>
    </section>
  );
}
