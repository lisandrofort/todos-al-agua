import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import "../theme.css";
import "./Login.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import LoginIntro from "../components/LoginIntro";
import LoginMessages from "../components/LoginMessages";
import { useAuth } from "../auth/AuthContext";
import { linksPara } from "../utils/navLinks";

const navLinks = linksPara("login");

// Define a dónde ir después del login: al destino original o al inicio.
function destinoDespuesDelLogin(location) {
  const estado = location.state;
  if (estado === null || estado === undefined) {
    return "/";
  }

  const destino = estado.from;
  if (typeof destino !== "string") {
    return "/";
  }

  // URL resuelve rutas relativas y absolutas; comparamos origin para no
  // aceptar un state manipulado con un sitio externo (por ejemplo "//evil.com").
  let url;
  try {
    url = new URL(destino, window.location.origin);
  } catch {
    return "/";
  }

  if (url.origin !== window.location.origin) {
    return "/";
  }

  return url.pathname + url.search + url.hash;
}

// Dice si el email tiene forma válida: un "@", usuario y dominio con punto.
function esEmailValido(email) {
  const emailLimpio = email.trim();
  const partes = emailLimpio.split("@");

  // Debe tener exactamente un "@", algo antes, y un "." en la parte del dominio
  if (partes.length !== 2) return false;

  const usuario = partes[0];
  const dominio = partes[1];

  if (usuario.length === 0) return false;
  if (usuario.includes(" ")) return false;
  if (!dominio.includes(".")) return false;
  if (dominio.startsWith(".")) return false;
  if (dominio.endsWith(".")) return false;
  if (dominio.includes(" ")) return false;

  return true;
}

// Revisa que email y contraseña estén bien escritos.
function validate(values) {
  const errors = {};

  // trim() elimina espacios en blanco
  if (!values.email.trim()) {
    errors.email = "Ingresá tu email.";
  } else if (!esEmailValido(values.email)) {
    errors.email = "Ingresá un email válido.";
  }

  if (!values.password) {
    errors.password = "Ingresá tu contraseña.";
  } else if (values.password.length < 6) {
    errors.password = "La contraseña debe tener al menos 6 caracteres.";
  }

  return errors;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login, sessionExpired } = useAuth();

  // Guardo el estado que viene de otra pantalla (registro, recuperación, ruta intentada).
  const estadoAnterior = location.state;

  // True si venimos del registro.
  let registered = false;
  // True si venimos de cambiar la contraseña.
  let recovered = false;
  if (estadoAnterior !== null && estadoAnterior !== undefined) {
    if (estadoAnterior.registered === true) {
      registered = true;
    }
    if (estadoAnterior.recovered === true) {
      recovered = true;
    }
  }

  // GuestRoute ya saca a los usuarios autenticados de /login; el mensaje
  // "necesita admin" era código inalcanzable y se removió.
  let esAdmin = false;
  if (user !== null && user !== undefined) {
    if (user.rol === "admin") {
      esAdmin = true;
    }
  }

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Guarda lo que el usuario escribe en el email.
  function handleEmailChange(event) {
    setEmail(event.target.value);
    setErrors({});
  }

  // Guarda lo que el usuario escribe en la contraseña.
  function handlePasswordChange(event) {
    setPassword(event.target.value);
    setErrors({});
  }

  // Al apretar "Ingresar": valida, llama al login y navega.
  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validate({ email, password });
    setErrors(nextErrors);

    // Cuenta si hay o no errores
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password: password });

      // Vamos al destino original (por ejemplo /admin/menu) o al inicio.
      const destino = destinoDespuesDelLogin(location);

      // replace: true evita que el botón "atrás" te devuelva al login.
      navigate(destino, { replace: true });
    } catch (error) {
      setErrors({ general: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  let errorEmail = null;
  if (errors.email) {
    errorEmail = (
      <p className="login-error" role="alert">
        {errors.email}
      </p>
    );
  }

  let errorPassword = null;
  if (errors.password) {
    errorPassword = (
      <p className="login-error" role="alert">
        {errors.password}
      </p>
    );
  }

  let textoBoton = "Ingresar";
  if (submitting) {
    textoBoton = "Ingresando...";
  }

  return (
    <div className="login">
      <Header
        links={navLinks}
        logoHref="/"
        cta={{ href: "/registro", label: "Registrarse" }}
      />

      <main className="login-main">
        <div className="container login-layout">
          <LoginIntro />

          <section className="login-card" aria-labelledby="login-card-title">
            <h2 id="login-card-title">Iniciá sesión</h2>
            <p className="login-card-subtitle">
              Ingresá tus datos para continuar.
            </p>

            <LoginMessages
              sessionExpired={sessionExpired}
              isAdmin={esAdmin}
              registered={registered}
              recovered={recovered}
              error={errors.general}
            />

            <form className="login-form" onSubmit={handleSubmit} noValidate>
              <div className="login-field">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nombre@ejemplo.com"
                  value={email}
                  onChange={handleEmailChange}
                  aria-invalid={Boolean(errors.email)}
                />
                {errorEmail}
              </div>

              <div className="login-field">
                <label htmlFor="login-password">Contraseña</label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Tu contraseña"
                  value={password}
                  onChange={handlePasswordChange}
                  aria-invalid={Boolean(errors.password)}
                />
                {errorPassword}
              </div>

              <div className="login-options">
                <Link className="login-forgot" to="/recuperar">
                  ¿Olvidé mi contraseña?
                </Link>
              </div>

              <button
                className="btn btn-primary btn-block"
                type="submit"
                disabled={submitting}
              >
                {textoBoton}
              </button>
            </form>

            <p className="login-register">
              ¿No tenés cuenta?{" "}
              <Link to="/registro" state={location.state}>
                Registrate
              </Link>
            </p>
          </section>
        </div>
      </main>

      <Footer links={navLinks} />
    </div>
  );
}
