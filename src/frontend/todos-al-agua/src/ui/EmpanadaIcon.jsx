function Dibujo({ children }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export default function EmpanadaIcon() {
  return (
    <Dibujo>
      <path d="M7 31c0-10 7-18 17-18s17 8 17 18H7Z" />
      <path d="m7 31 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3" />
      <path d="M17 22c2-2 5-2 7 0" />
    </Dibujo>
  );
}
