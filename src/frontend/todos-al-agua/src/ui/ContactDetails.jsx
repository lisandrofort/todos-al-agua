import Button from "./Button";
import { Icono } from "./icons";
import "./ContactDetails.css";

export default function ContactDetails({ items, action, note, children }) {
  let pie = null;
  if (children !== null && children !== undefined) {
    pie = children;
  } else if (action !== null && action !== undefined) {
    pie = (
      <Button href={action.href} variant="light" block>
        {action.label}
      </Button>
    );
  }

  return (
    <div className="contact-panel">
      <ul className="contact-list">
        {items.map((item) => (
          <li key={item.label}>
            <Icono nombre={item.icono} />
            <span>
              <small>{item.label}</small>
              <strong>{item.value}</strong>
            </span>
          </li>
        ))}
      </ul>

      {pie}
      <p className="contact-note">{note}</p>
    </div>
  );
}
