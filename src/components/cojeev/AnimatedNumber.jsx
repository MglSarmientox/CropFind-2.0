import * as React from 'react';
import { animate } from 'motion';
import { cn } from '@/lib/cojeev/utils';
import { motionTokens } from '@/lib/cojeev-motion/choreography';
import { getSettingsSnapshot } from '@/lib/cojeev-motion/settings';
import { mixNumber, numberParts } from '@/lib/cojeev/number-motion';
import { useReducedMotion } from '@/lib/cojeev-motion/use-reduced-motion';
import { useMotionVisibility } from '@/lib/cojeev-motion/use-motion-visibility';

const DECIMAL = 10;
const MAX_TILT = 72;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export function AnimatedNumber({
  value: target,
  spring,
  bend = 0.22,
  step: wheelStep = 0,
  start: startAt = 0,
  className,
  format: formatOptions,
  style,
  duration: customDuration,
  respectMotion,
  perspective = 280,
  ...props
}) {
  const host = React.useRef(null);
  const { motion: motionOn, flow } = getSettingsSnapshot();
  const reduced = useReducedMotion();
  const { enabled, inView } = useMotionVisibility(host, host.current);
  const quiet = reduced || motionOn.mode === 'off' || flow.variant === 'off';

  const formatter = React.useMemo(
    () => new Intl.NumberFormat('en-US', formatOptions),
    [formatOptions],
  );
  const digits = React.useMemo(
    () => new Intl.NumberFormat('en-US', { useGrouping: false }),
    [],
  );

  const structure = React.useMemo(() => numberParts(formatter, target), [formatter, target]);
  const numeric = structure.filter((part) => typeof part.digit === 'number');
  const hasDigits = numeric.length > 0;

  // `start` se proyecta con el mismo formateador para que las claves coincidan.
  // Las posiciones que solo existen en el destino arrancan en cero: asi los
  // digitos que sobran crecen en vez de aparecer de golpe.
  const startMap = React.useMemo(() => {
    const map = new Map();
    for (const part of numberParts(formatter, startAt)) {
      if (typeof part.digit === 'number') map.set(part.key, part.digit);
    }
    return map;
  }, [formatter, startAt]);
  const origins = numeric.map((part) => startMap.get(part.key) ?? 0);

  const values = React.useRef(new Map());
  const started = React.useRef(false);
  const [, bump] = React.useReducer((n) => n + 1, 0);

  const mix = React.useCallback((t) => (bend === 0 ? t : t * t * (3 - 2 * t)), [bend]);

  const commit = React.useCallback((key, value) => {
    values.current.set(key, wheelStep > 0 && value % wheelStep !== 0
      ? Math.round(value / wheelStep) * wheelStep
      : value);
  }, [wheelStep]);

  React.useEffect(() => {
    const settle = () => {
      numeric.forEach((part) => commit(part.key, part.digit));
      bump();
    };

    if (respectMotion || quiet || !hasDigits) {
      settle();
      started.current = true;
      return;
    }

    // Fuera de vista el numero se queda congelado en su valor inicial: el efecto
    // vuelve a correr cuando `inView` cambia y entonces si cuenta.
    if (!enabled || !inView) {
      if (!started.current) numeric.forEach((part, i) => commit(part.key, origins[i]));
      bump();
      return;
    }

    const from = numeric.map((part, i) =>
      started.current && values.current.has(part.key) ? values.current.get(part.key) : origins[i],
    );
    started.current = true;

    const delta = Math.max(...numeric.map((part, i) => Math.abs(part.digit - from[i])), 0);
    const duration =
      customDuration ?? (spring ? (spring.duration ?? 0.9) : Math.min(2.2, 0.7 + delta / 90));

    const controls = animate(0, 1, {
      duration,
      ease: spring ? (spring.ease ?? motionTokens.ease.settle) : [...motionTokens.ease.settle],
      onUpdate: (t) => {
        numeric.forEach((part, i) => commit(part.key, mixNumber(from[i], part.digit, mix(t))));
        bump();
      },
      onComplete: settle,
    });

    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, structure, quiet, enabled, inView, spring, customDuration, respectMotion, mix, commit]);

  return (
    <span
      {...props}
      ref={host}
      data-slot="animated-number"
      className={cn('v-animated-number', className)}
      style={{ ...style, perspective: hasDigits ? `${perspective}px` : undefined }}
    >
      {structure.map((part) => {
        if (typeof part.digit !== 'number') {
          return (
            <span key={part.key} data-slot="animated-number-part" data-nmp={part.key}>
              {part.text}
            </span>
          );
        }

        const current = values.current.get(part.key) ?? part.digit;
        const depth = (current - (current > 5 ? 10 : 0)) / DECIMAL;

        return (
          <span
            key={part.key}
            data-slot="animated-number-part"
            data-nmp={part.key}
            data-nmp-d={part.digit}
            className="v-animated-number__part"
            style={{
              display: 'inline-block',
              transform: `translateZ(${-depth * 100}%) rotateX(${clamp(depth * 90 - 45, -MAX_TILT, MAX_TILT)}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {digits.format(current)}
          </span>
        );
      })}
    </span>
  );
}
