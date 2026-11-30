import "./Footer.css";

export default function Footer() {
  return (
    <footer className="home-footer">
      <div className="container footer-inner">
        <p className="footer-brand">Todos al Agua Necochea</p>
        <p>© {new Date().getFullYear()} Todos al Agua</p>
      </div>
    </footer>
  );
}
