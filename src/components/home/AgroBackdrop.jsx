import { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';

// Hojas decorativas del fondo del inicio. Cada una cae a distinta velocidad,
// con distinto retraso, tamaño y tono (verde hoja / marrón tierra / cosecha)
// para que el conjunto se sienta orgánico y no mecánico.
//
// Se mantienen pocas (4): cada hoja viva es una capa de composición que corre
// sin parar sobre un fondo fijo, y más allá de eso el ojo no distingue el extra.
// Menos capas = scroll más fluido y menos GPU en reposo.
const LEAVES = [
  { left: '8%', size: 26, duration: 23, delay: 0, drift: 90, sway: 5.5, opacity: 0.5, color: 'text-yellow-200' },
  { left: '31%', size: 30, duration: 27, delay: 7, drift: 110, sway: 6.3, opacity: 0.4, color: 'text-lime-200' },
  { left: '58%', size: 24, duration: 25, delay: 10, drift: 80, sway: 5.8, opacity: 0.45, color: 'text-[#F8F7F3]' },
  { left: '86%', size: 25, duration: 24, delay: 4, drift: -85, sway: 5.4, opacity: 0.5, color: 'text-green-200' },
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

      {/* Manchas de luz: dorado cosecha, arcilla y verde profundo */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,rgba(255,195,0,0.14),transparent_45%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_88%_18%,rgba(165,104,58,0.24),transparent_42%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_92%,rgba(68,122,76,0.22),transparent_48%)]" />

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
