import { useEffect, useState } from "react";
import { apiMenu } from "../../api/client";
import { convertirPreciosPorTamano } from "../../utils/menuUtils";
import EditorMenu from "./EditorMenu";

// Este archivo solo espera a que llegue el menú de Firestore.
// Después se lo pasa al editor, que ya arranca con los datos correctos.
export default function MenuPanel() {
  const [menu, setMenu] = useState(null); // null = todavía no llegó
  const [error, setError] = useState("");

  useEffect(() => {
    apiMenu
      .getAll()
      .then((data) => {
        if (Array.isArray(data)) {
          setMenu(convertirPreciosPorTamano(data));
          setError("");
        } else {
          console.warn("La API no devolvió una lista de categorías.");
          setError("El servidor devolvió un menú con formato no válido.");
        }
      })
      .catch((cause) => {
        console.warn("No se pudo cargar el menú para editar.", cause);
        setError("No se pudo cargar el menú desde el servidor.");
      });
  }, []);

  let contenido;
  if (!menu) {
    let texto = "Cargando el menú desde el servidor...";
    if (error) {
      texto = error;
    }
    contenido = <p className="admin-note">{texto}</p>;
  } else {
    contenido = <EditorMenu menu={menu} setMenu={setMenu} />;
  }

  return contenido;
}
