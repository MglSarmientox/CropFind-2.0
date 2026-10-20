import { useEffect, useState } from 'react';
import {
  Leaf,
  Sprout,
  Apple,
  Carrot,
  Grape,
  Wheat,
  Cherry,
  Citrus,
  Salad,
  Flower2,
} from 'lucide-react';

// Fondo decorativo "vivo": hojas y productos del agro caen suavemente. Usa
// iconos de la librería (los mismos del inicio con sesión) en lugar de emojis.
//
// `start` es el punto (0→1) del recorrido en el que aparece el icono al cargar
// la pantalla. Se traduce en un animation-delay NEGATIVO, así que desde el
// primer frame hay elementos repartidos por toda la pantalla bajando (no se
// quedan arriba esperando). Es puramente decorativo (aria-hidden) y se pausa
// cuando la pestaña no está visible ni cuando el usuario pide movimiento reducido.
const FALLING = [
  { Icon: Leaf, left: '6%', size: 22, duration: 22, start: 0.05, drift: 70, sway: 6, opacity: 0.5 },
  { Icon: Apple, left: '14%', size: 20, duration: 27, start: 0.62, drift: -60, sway: 5, opacity: 0.55 },
  { Icon: Salad, left: '24%', size: 21, duration: 25, start: 0.28, drift: 80, sway: 6.5, opacity: 0.45 },
  { Icon: Sprout, left: '33%', size: 24, duration: 29, start: 0.85, drift: -90, sway: 5.5, opacity: 0.4 },
  { Icon: Grape, left: '44%', size: 19, duration: 24, start: 0.46, drift: 65, sway: 5, opacity: 0.5 },
  { Icon: Carrot, left: '54%', size: 20, duration: 26, start: 0.12, drift: -75, sway: 6.2, opacity: 0.45 },
  { Icon: Wheat, left: '63%', size: 22, duration: 28, start: 0.72, drift: 85, sway: 5.8, opacity: 0.42 },
  { Icon: Leaf, left: '72%', size: 23, duration: 23, start: 0.35, drift: -80, sway: 6, opacity: 0.48 },
  { Icon: Citrus, left: '81%', size: 20, duration: 30, start: 0.93, drift: 70, sway: 5.4, opacity: 0.5 },
  { Icon: Flower2, left: '90%', size: 22, duration: 26, start: 0.55, drift: -65, sway: 6.4, opacity: 0.44 },
  { Icon: Cherry, left: '97%', size: 21, duration: 25, start: 0.2, drift: -70, sway: 5.6, opacity: 0.46 },
];

// Delay negativo = arrancar la animación ya avanzada. Repartimos los iconos por
// toda la altura visible y alternamos sentidos para que el goteo sea continuo.
const startDelay = (item) => `-${(item.start * item.duration).toFixed(2)}s`;

export default function FallingProduce() {
  // Pausa las animaciones cuando la pestaña no está visible.
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${hidden ? 'produce-paused' : ''}`}
    >
      {/* Base verde oscuro → marrón */}
      <div className="absolute inset-0 bg-gradient-to-b from-green-950 via-emerald-950 to-earth-950" />

      {/* Manchas de luz: dorado cosecha, arcilla y verde profundo */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,rgba(255,195,0,0.14),transparent_45%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_88%_18%,rgba(165,104,58,0.24),transparent_42%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_92%,rgba(68,122,76,0.22),transparent_48%)]" />

      {/* Hojas y productos cayendo (iconos, no emojis) */}
      {FALLING.map(({ Icon, ...item }, i) => (
        <span
          key={i}
          className="produce-fall"
          style={{
            left: item.left,
            opacity: item.opacity,
            '--produce-duration': `${item.duration}s`,
            '--produce-delay': startDelay(item),
            '--produce-drift': `${item.drift}px`,
          }}
        >
          <span className="produce-sway" style={{ '--produce-sway-duration': `${item.sway}s` }}>
            <Icon
              className="text-lime-200/70"
              style={{ width: `${item.size}px`, height: `${item.size}px` }}
              strokeWidth={1.5}
            />
          </span>
        </span>
      ))}
    </div>
  );
}
