import { createContext, useContext } from "react";

// Canal compartido de autenticación: lo llena AuthProvider.
export const AuthContext = createContext(null);

// Devuelve la sesión (usuario, permisos, login/logout) desde AuthProvider.
// Solo puede usarse dentro de <AuthProvider>; si no, avisa con un error.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }

  return context;
}
