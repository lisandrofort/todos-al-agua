// Agrupa las operaciones del backend por tema; client.js ejecuta las peticiones.
import { refreshToken, request } from "./client";

function normalizarEmail(email) {
  return email.trim().toLowerCase();
}

// Login, registro y recuperación.
export const apiAuth = {
  // Ingresar con email y contraseña.
  login(email, password) {
    return request("/users/login", "POST", { email, password });
  },

  // Crear cuenta con el email normalizado.
  register(name, email, password) {
    const emailLimpio = normalizarEmail(email);
    return request("/users/register", "POST", {
      name,
      email: emailLimpio,
      password,
    });
  },

  // Preguntar si el email ya está registrado.
  emailExists(email) {
    const emailLimpio = normalizarEmail(email);
    const query = encodeURIComponent(emailLimpio);
    return request("/users/exists?email=" + query);
  },

  // Pedir el mail con el link de recuperación.
  forgotPassword(email) {
    return request("/users/forgot-password", "POST", {
      email: normalizarEmail(email),
    });
  },

  // Guardar la contraseña nueva con el token del mail.
  resetPassword(token, password) {
    return request("/users/reset-password", "POST", { token, password });
  },

  // Pedir un JWT nuevo sin escribir la contraseña. Sigue devolviendo { token }.
  refresh() {
    return refreshToken();
  },
};

// Formulario de contacto.
export const apiContact = {
  send: (data) => request("/contact", "POST", data),
};

// Carta: leer es público, escribir pide admin.
export const apiMenu = {
  getAll: () => request("/menu"),
  getById: (id) => request("/menu/" + encodeURIComponent(id)),
  create: (data) => request("/menu", "POST", data, true),
  update: (id, data) =>
    request("/menu/" + encodeURIComponent(id), "PUT", data, true),
  remove: (id) =>
    request("/menu/" + encodeURIComponent(id), "DELETE", null, true),
};

// Usuarios: todo pide admin.
export const apiUsers = {
  getAll: () => request("/users", "GET", null, true),
  getById: (id) =>
    request("/users/" + encodeURIComponent(id), "GET", null, true),
  update: (id, data) =>
    request("/users/" + encodeURIComponent(id), "PUT", data, true),
  remove: (id) =>
    request("/users/" + encodeURIComponent(id), "DELETE", null, true),
};
