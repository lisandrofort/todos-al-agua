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

export function SalsaIcon() {
  return (
    <Dibujo>
      <path d="M19 8h10v5l3 5v19a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V18l3-5V8Z" />
      <path d="M19 8h10M17 24h14" />
      <path d="M22 31c2-2 5-2 7 0" />
    </Dibujo>
  );
}

export function SinTaccIcon() {
  return (
    <Dibujo>
      <path d="M13 9c4 0 6 3 6 7 0 5-3 9-6 9s-6-4-6-9c0-4 2-7 6-7Z" />
      <path d="M13 25v14" />
      <path d="M30 12c4 0 7 3 7 7 0 5-3 8-7 8s-7-3-7-8c0-4 3-7 7-7Z" />
      <path d="M30 27v13" />
      <path d="m9 9 30 30" />
    </Dibujo>
  );
}

export function EmpanadaIcon() {
  return (
    <Dibujo>
      <path d="M7 31c0-10 7-18 17-18s17 8 17 18H7Z" />
      <path d="m7 31 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3" />
      <path d="M17 22c2-2 5-2 7 0" />
    </Dibujo>
  );
}

export function BurgerIcon() {
  return (
    <Dibujo>
      <path d="M8 18c0-7 7-11 16-11s16 4 16 11H8Z" />
      <path d="M8 22h32" />
      <path d="M8 27c3 0 3 3 6 3s3-3 6-3 3 3 6 3 3-3 6-3 3 3 6 3" />
      <path d="M9 34h30v3a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4v-3Z" />
      <circle cx="18" cy="14" r="1" fill="currentColor" stroke="none" />
      <circle cx="27" cy="12" r="1" fill="currentColor" stroke="none" />
    </Dibujo>
  );
}

export function CarneIcon() {
  return (
    <Dibujo>
      <path d="M16 9c9-3 20 2 21 12 1 8-5 15-13 15-8 0-14-5-15-12-1-6 1-12 7-15Z" />
      <path d="M12 26c-4 1-6 4-5 7 1 2 5 2 8 0" />
      <path d="M20 17c3-2 7-2 10 1" />
    </Dibujo>
  );
}

export function PolloIcon() {
  return (
    <Dibujo>
      <path d="M30 7c7 0 12 5 12 12s-5 12-12 12c-4 0-7-2-9-5-2-3-2-7 0-10 2-4 5-9 9-9Z" />
      <path d="M21 26 13 34" />
      <circle cx="11" cy="37" r="4" />
      <circle cx="18" cy="34" r="4" />
      <path d="M33 14h.01" />
    </Dibujo>
  );
}

export function MilanesaIcon() {
  return (
    <Dibujo>
      <path d="M11 25c-2-6 2-13 9-15 5-2 9 1 13 3 5 3 8 8 6 14-2 6-8 9-14 9-7 0-12-4-14-11Z" />
      <circle cx="17" cy="18" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="24" cy="15" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="30" cy="20" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="20" cy="25" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="27" cy="28" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="15" cy="30" r="1.4" fill="currentColor" stroke="none" />
    </Dibujo>
  );
}

export function BondiolaIcon() {
  return (
    <Dibujo>
      <path d="M7 26c0-4 3-7 7-7h20c4 0 7 3 7 7v10a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V26Z" />
      <path d="M7 26c0-6 5-10 11-10h12c6 0 11 4 11 10" />
      <path d="M14 30c3-2 6-2 9 0s6 2 11 0" />
    </Dibujo>
  );
}

export function SandwichIcon() {
  return (
    <Dibujo>
      <path d="M8 17c0-5 7-9 16-9s16 4 16 9l-3 4H11l-3-4Z" />
      <path d="M11 21h26l-2 5H13l-2-5Z" />
      <path d="M13 26h22l-2 9H15l-2-9Z" />
      <path d="M13 35h22l-3 5H16l-3-5Z" />
    </Dibujo>
  );
}

export function MedallonIcon() {
  return (
    <Dibujo>
      <circle cx="24" cy="24" r="15" />
      <circle cx="24" cy="24" r="9" />
      <path d="M18 20c3-2 6-2 9 0M18 28c3 2 6 2 9 0" />
    </Dibujo>
  );
}

export function CroissantIcon() {
  return (
    <Dibujo>
      <path d="M8 30c0-9 7-16 16-16s16 7 16 16c-5 4-11 5-16 5s-11-1-16-5Z" />
      <path d="M16 20c2 4 2 9 0 13M24 17c2 5 2 11 0 18M32 20c-2 4-2 9 0 13" />
    </Dibujo>
  );
}

export function CoffeeIcon() {
  return (
    <Dibujo>
      <path d="M10 20h24v11a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7V20Z" />
      <path d="M34 23h4a4 4 0 0 1 0 8h-4" />
      <path d="M16 13c0-2 2-3 2-5M23 13c0-2 2-3 2-5M30 13c0-2 2-3 2-5" />
      <path d="M10 42h28" />
    </Dibujo>
  );
}

export function CakeIcon() {
  return (
    <Dibujo>
      <path d="M9 39V25h30v14H9Z" />
      <path d="M9 25c4-4 7 2 11 0s7-4 11 0 7 2 9 0" />
      <path d="M9 33h30" />
      <path d="M24 25v-6" />
      <circle cx="24" cy="16" r="2.5" fill="currentColor" stroke="none" />
    </Dibujo>
  );
}

export function WineIcon() {
  return (
    <Dibujo>
      <path d="M14 8h20l-2 14a8 8 0 0 1-16 0L14 8Z" />
      <path d="M24 30v10M17 42h14" />
      <path d="M17 16h14" />
    </Dibujo>
  );
}

export function BeerIcon() {
  return (
    <Dibujo>
      <path d="M10 16h26v22a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V16Z" />
      <path d="M36 21h4a5 5 0 0 1 0 10h-4" />
      <path d="M10 21c5-4 8 3 13 0s8 3 13 0v-5c-5 3-8-4-13-1s-8-3-13 1v5Z" />
      <path d="M19 30v8M27 30v8" />
    </Dibujo>
  );
}

export function SodaIcon() {
  return (
    <Dibujo>
      <path d="M15 15h18l-2 25a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3l-2-25Z" />
      <path d="M15 15h18M17 22h14" />
      <path d="M22 8l3 7" />
      <circle cx="22" cy="30" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="28" cy="34" r="1.3" fill="currentColor" stroke="none" />
    </Dibujo>
  );
}

