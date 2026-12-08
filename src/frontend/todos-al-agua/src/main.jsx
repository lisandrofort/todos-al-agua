import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import AuthProvider from "./auth/AuthProvider";
import SessionWarning from "./components/SessionWarning";
import LoadingScreen from "./components/LoadingScreen";
import router from "./routes/index.jsx";
import "./index.css";

// Un solo proveedor: el de la sesión.
// Cada pantalla carga los datos que necesita directamente desde la API.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      {/* Aviso que se muestra mientras se cargan la sesión o los datos iniciales. */}
      <LoadingScreen />
      {/* Aviso que aparece cuando la sesión está a punto de vencer. */}
      <SessionWarning />
      {/* Interfaz principal y rutas de la aplicación. */}
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
);
