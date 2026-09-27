const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
};

const view = '0 0 64 64';

/** Silueta de hoja de café: elipse con nervadura y borde aserrado. */
function CoffeeLeaf({ className }) {
  return (
    <g className={className} {...stroke} strokeWidth={1.6}>
      <path d="M32 6C46 6 56 17 56 30c0 12-9 22-22 25-3 .6-6 .6-9 0C13 52 8 42 8 30 8 17 18 6 32 6Z" />
      <path d="M32 8v46" />
      <path d="M32 18c4 1.5 6.5 4 7.5 7.5M32 18c-4 1.5-6.5 4-7.5 7.5M32 30c4.5 1.5 7.5 4.5 8.5 8.5M32 30c-4.5 1.5-7.5 4.5-8.5 8.5M32 41c4 1.5 6.5 4 7.5 7.5M32 41c-4 1.5-6.5 4-7.5 7.5" />
    </g>
  );
}

export function CoffeeIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <CoffeeLeaf />
    </svg>
  );
}

/** Grano de cacao partido, con la fceta interior. */
export function CacaoIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <path d="M32 4c13 5 21 16 21 28 0 12-9 24-21 28C19 56 10 44 10 32 10 20 19 9 32 4Z" />
        <path d="M32 6v52" />
        <path d="M32 16c6 2 10 6 11 11M32 48c-6-2-10-6-11-11" />
        <path d="M22 25c4 1.5 6.5 4 7.5 7.5M42 25c-4 1.5-6.5 4-7.5 7.5" />
      </g>
    </svg>
  );
}

/** Brote joven: dos cotiledones y el tallo. */
export function SproutIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <path d="M32 58V28" />
        <path d="M32 36C20 34 12 27 12 18c12 0 20 6 20 18Z" />
        <path d="M32 30c12-2 20-9 20-18-12 0-20 6-20 18Z" />
        <path d="M22 58h20" />
      </g>
    </svg>
  );
}

/** Fruto de maracuya en corte, con su corola y las semillas. */
export function MaracuyaIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <ellipse cx="32" cy="34" rx="20" ry="17" />
        <ellipse cx="32" cy="34" rx="11" ry="9" />
        <path d="M32 17c-2-5-6-8-11-9M32 17c2-5 6-8 11-9" />
        <path d="M32 43v4M26 40l-3 5M38 40l3 5" />
      </g>
    </svg>
  );
}

/** Surco de cultivo en perspectiva. */
export function FurrowIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <path d="M6 50h52" />
        <path d="M32 50 18 20h28L32 50Z" />
        <path d="M32 50 27 20M32 50l5-30" />
        <path d="M22 34h20" />
      </g>
    </svg>
  );
}

/** Sol de campo: disco con rayos, sin relleno. */
export function SunIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <circle cx="32" cy="32" r="11" />
        <path d="M32 6v8M32 50v8M6 32h8M50 32h8M13.6 13.6l5.7 5.7M44.7 44.7l5.7 5.7M50.4 13.6l-5.7 5.7M19.3 44.7l-5.7 5.7" />
      </g>
    </svg>
  );
}

/** Saco de empaque visto de frente. */
export function SackIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <path d="M26 8c-6 4-9 8-9 12 0 3 1 5 1 8 0 4-4 8-4 16 0 8 8 12 18 12s18-4 18-12c0-8-4-12-4-16 0-3 1-5 1-8 0-4-3-8-9-12" />
        <path d="M24 8c2 3 14 3 16 0" />
        <path d="M19 34h26" />
      </g>
    </svg>
  );
}

/** Dos lomas con surcos de cultivo. */
export function HillsIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <path d="M4 50h56" />
        <path d="M4 50 20 26l10 13 8-10 22 21" />
        <path d="M14 50c6-8 12-8 18 0M36 50c6-8 12-8 18 0" />
      </g>
    </svg>
  );
}

/** Muestra de suelo en seccion: horizonentes y raiz. */
export function SoilIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <path d="M8 18h48v34a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V18Z" />
        <path d="M8 30h48" />
        <path d="M32 30v26" />
        <path d="M32 40c-4 2-7 4-9 8M32 40c4 2 7 4 9 8" />
        <path d="M14 12h36" />
      </g>
    </svg>
  );
}

/** Cesta de cosecha con dos frutos maduros. */
export function BasketIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <path d="M14 24h36l-4 26a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4l-4-26Z" />
        <path d="M20 24c0-8 5-12 12-12s12 4 12 12" />
        <path d="M22 32c-3-3-3-7 0-10 3 3 3 7 0 10ZM42 32c-3-3-3-7 0-10 3 3 3 7 0 10Z" />
      </g>
    </svg>
  );
}

/** Gota de riego. */
export function DropIcon(props) {
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...props}>
      <g {...stroke} strokeWidth={1.6}>
        <path d="M32 8c8 12 14 20 14 28a14 14 0 0 1-28 0c0-8 6-16 14-28Z" />
        <path d="M24 36a8 8 0 0 0 8 8" />
      </g>
    </svg>
  );
}

const registry = {
  coffee: CoffeeIcon,
  cacao: CacaoIcon,
  sprout: SproutIcon,
  maracuya: MaracuyaIcon,
  furrow: FurrowIcon,
  sun: SunIcon,
  sack: SackIcon,
  hills: HillsIcon,
  soil: SoilIcon,
  basket: BasketIcon,
  drop: DropIcon,
};

/** Dibujo agro por nombre, con la misma firma que el resto de los iconos del proyecto. */
export function AgroDrawing({ name, ...props }) {
  const Drawing = registry[name] ?? SproutIcon;
  return <Drawing {...props} />;
}
