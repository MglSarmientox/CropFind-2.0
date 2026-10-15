import { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';

// Hojas decorativas del fondo del inicio. Cada una cae a distinta velocidad,
// con distinto retraso, tamaño y tono (verde hoja / marrón tierra / cosecha)
// para que el conjunto se sienta orgánico y no mecánico.
//
// Se mantienen pocas (8): cada hoja viva es una capa de composición que corre
// sin parar, y más allá de eso el ojo no distingue el extra. Menos capas =
// scroll más fluido, sobre todo encima de los cristales con blur.
const LEAVES = [
  { left: '5%', size: 26, duration: 23, delay: 0, drift: 90, sway: 5.5, opacity: 0.5, color: 'text-white' },
  { left: '18%', size: 18, duration: 18, delay: 3, drift: -70, sway: 4.2, opacity: 0.62, color: 'text-green-100' },
  { left: '30%', size: 30, duration: 27, delay: 7, drift: 110, sway: 6.3, opacity: 0.4, color: 'text-white' },
  { left: '43%', size: 16, duration: 16, delay: 1.5, drift: -60, sway: 3.8, opacity: 0.58, color: 'text-amber-100' },
  { left: '56%', size: 24, duration: 25, delay: 10, drift: 80, sway: 5.8, opacity: 0.45, color: 'text-white' },
  { left: '69%', size: 15, duration: 17, delay: 4, drift: -55, sway: 3.6, opacity: 0.62, color: 'text-green-100' },
  { left: '82%', size: 25, duration: 24, delay: 6, drift: 85, sway: 5.4, opacity: 0.5, color: 'text-white' },
  { left: '93%', size: 32, duration: 30, delay: 2, drift: 120, sway: 7, opacity: 0.34, color: 'text-lime-100' },
];

export default function AgroBackdrop() {
  // Pausa las animaciones cuando la pestaña no está visible: no tiene sentido
  // gastar GPU renderizando hojas que nadie está mirando.
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${hidden ? 'leaf-paused' : ''}`}
    >
      {/* Base verde oscuro → marrón */}
      <div className="absolute inset-0 bg-gradient-to-b from-green-950 via-emerald-950 to-earth-950" />

      {/* Manchas de luz: lima verde, arcilla y verde bosque */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,rgba(144,192,70,0.18),transparent_45%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_88%_18%,rgba(168,104,47,0.24),transparent_42%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_92%,rgba(95,139,58,0.2),transparent_48%)]" />

      {/* Hojas en movimiento */}
      {LEAVES.map((leaf, i) => (
        <span
          key={i}
          className="leaf-fall"
          style={{
            left: leaf.left,
            opacity: leaf.opacity,
            '--leaf-duration': `${leaf.duration}s`,
            '--leaf-delay': `${leaf.delay}s`,
            '--leaf-drift': `${leaf.drift}px`,
          }}
        >
          <Leaf
            className={`leaf-sway ${leaf.color}`}
            style={{ width: leaf.size, height: leaf.size, '--leaf-sway-duration': `${leaf.sway}s` }}
            strokeWidth={1.5}
          />
        </span>
      ))}
    </div>
  );
}
