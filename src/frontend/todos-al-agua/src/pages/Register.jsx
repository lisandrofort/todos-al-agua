import { useEffect, useState } from "react";
import { apiAuth } from "../api/servicios";
import { Link, useLocation, useNavigate } from "react-router";
import "../theme.css";
import "./Login.css";
import "./Register.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Logo from "../ui/Logo";
import { linksPara } from "../utils/navLinks";

const navLinks = linksPara("registro");

function validate(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Ingresá tu nombre y apellido.";
  } else if (values.name.trim().length < 3) {
    errors.name = "Ingresá tu nombre completo.";
  }

  if (!values.email.trim()) {
    errors.email = "Ingresá tu email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Ingresá un email válido.";
  }

  if (!values.password) {
    errors.password = "Ingresá una contraseña.";
  } else if (values.password.length < 6) {
    errors.password = "La contraseña debe tener al menos 6 caracteres.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirmá tu contraseña.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Las contraseñas no coinciden.";
  }

  return errors;
}

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [emailStatus, setEmailStatus] = useState(null);

  // Chequeo de disponibilidad mientras se escribe (debounce).
  useEffect(() => {
    const email = form.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return undefined;

    const timer = setTimeout(async () => {
      try {
        const { exists } = await apiAuth.emailExists(email);
        let estado = "available";
        if (exists) {
          estado = "taken";
        }
        setEmailStatus(estado);
      } catch {
        setEmailStatus(null);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [form.email]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    if (name === "email") setEmailStatus(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      await apiAuth.register(form.name.trim(), form.email.trim(), form.password);

      let desde = null;
      if (location.state !== null && location.state !== undefined) {
        desde = location.state.from;
      }
      navigate("/login", {
        state: { registered: true, from: desde },
      });
    } catch (error) {
      if (/ya hay un registro con este email/i.test(error.message)) {
        setEmailStatus("taken");
        setErrors({ email: "Ya existe una cuenta con ese email" });
      } else {
        setErrors({ general: error.message });
      }
    } finally {
      setSubmitting(false);
    }
  }

  let errorGeneral = null;
  if (errors.general) {
    errorGeneral = (
      <p className="login-error" role="alert" style={{ marginBottom: 16 }}>
        {errors.general}
      </p>
    );
  }

  let errorName = null;
  if (errors.name) {
    errorName = (
      <p className="login-error" id="register-name-error" role="alert">
        {errors.name}
      </p>
    );
  }
  let descritoName = undefined;
  if (errors.name) {
    descritoName = "register-name-error";
  }

  let errorEmail = null;
  if (errors.email) {
    errorEmail = (
      <p className="login-error" id="register-email-error" role="alert">
        {errors.email}
      </p>
    );
  }
  let descritoEmail = undefined;
  if (errors.email) {
    descritoEmail = "register-email-error";
  }

  let avisoEmail = null;
  if (!errors.email && emailStatus === "taken") {
    avisoEmail = (
      <p className="login-error" role="status">
        Ya existe una cuenta con ese email.{" "}
        <Link to="/login">Iniciá sesión</Link>.
      </p>
    );
  } else if (!errors.email && emailStatus === "available") {
    avisoEmail = (
      <p className="register-email-ok" role="status">
        Email disponible
      </p>
    );
  }

  let errorPassword = null;
  if (errors.password) {
    errorPassword = (
      <p className="login-error" id="register-password-error" role="alert">
        {errors.password}
      </p>
    );
  }
  let descritoPassword = undefined;
  if (errors.password) {
    descritoPassword = "register-password-error";
  }

  let errorConfirm = null;
  if (errors.confirmPassword) {
    errorConfirm = (
      <p className="login-error" id="register-confirm-error" role="alert">
        {errors.confirmPassword}
      </p>
    );
  }
  let descritoConfirm = undefined;
  if (errors.confirmPassword) {
    descritoConfirm = "register-confirm-error";
  }

  let textoBoton = "Crear cuenta";
  if (submitting) {
    textoBoton = "Creando cuenta...";
  }

  return (
    <div className="login">
      <Header
        links={navLinks}
        logoHref="/"
        cta={{ href: "/login", label: "Iniciar sesión" }}
      />

      <main className="login-main">
        <div className="container login-layout">
          <section className="login-intro" aria-labelledby="register-intro-title">
            <Logo />

            <h1 id="register-intro-title" className="text-title">
              Sumate a la comunidad
            </h1>
            <p className="login-intro-copy">
              Creá tu cuenta para ser parte de la asociación y acceder a todos los
              espacios que ofrecemos en Necochea.
            </p>

            <ul className="login-benefits">
              <li>Accedé a las áreas de cantina y huerta.</li>
              <li>Enterate de las actividades y novedades.</li>
              <li>Formá parte de Flor de Pan y de la cantina inclusiva.</li>
            </ul>
          </section>

          <section className="login-card" aria-labelledby="register-card-title">
            <h2 id="register-card-title">Crear cuenta</h2>
            <p className="login-card-subtitle">
              Completá tus datos para registrarte.
            </p>

            {errorGeneral}

            <form className="login-form register-form" onSubmit={handleSubmit} noValidate>
              <div className="login-field">
                <label htmlFor="register-name">Nombre y apellido</label>
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Tu nombre completo"
                  value={form.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={descritoName}
                />
                {errorName}
              </div>

              <div className="login-field">
                <label htmlFor="register-email">Email</label>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nombre@ejemplo.com"
                  value={form.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={descritoEmail}
                />
                {errorEmail}
                {avisoEmail}
              </div>

              <div className="login-field">
                <label htmlFor="register-password">Contraseña</label>
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Mínimo 6 caracteres"
                  value={form.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={descritoPassword}
                />
                {errorPassword}
              </div>

              <div className="login-field">
                <label htmlFor="register-confirm-password">Confirmar contraseña</label>
                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repetí tu contraseña"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={descritoConfirm}
                />
                {errorConfirm}
              </div>

              <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
                {textoBoton}
              </button>
            </form>

            <p className="login-register">
              ¿Ya tenés cuenta?{" "}
              <Link to="/login" state={location.state}>
                Iniciá sesión
              </Link>
            </p>
          </section>
        </div>
      </main>

      <Footer links={navLinks} />
    </div>
  );
}
