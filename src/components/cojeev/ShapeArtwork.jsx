import * as React from 'react';
import { animate, motion, useMotionValue } from 'motion/react';
import { cn } from '@/lib/cojeev/utils';
import { signatureShapePaths } from '@/lib/cojeev/signature-shapes';
import { motionTokens, trackMotion, useChoreography } from '@/lib/cojeev-motion/choreography';
import { useMotionVisibility } from '@/lib/cojeev-motion/use-motion-visibility';
import { assignMotionRef } from '@/lib/cojeev-motion/refs';

const cycleDuration = (value) =>
  Number.isFinite(value) ? Math.max(4, Math.min(20, value)) : 10;
const cycleDelay = (value) => (Number.isFinite(value) ? Math.max(0, Math.min(3, value)) : 0);

const tones = {
  pink: '#F0A4CC',
  olive: '#A8BC75',
  blue: '#95BAE8',
  yellow: '#F1D369',
};

const degrees = (value, fallback) => {
  const angle = Number.isFinite(value) ? value : fallback;
  return Number(((((angle % 360) + 540) % 360) - 180).toFixed(3));
};

function artworkModel(options) {
  const name = options.name ?? 'daisy-12';
  if (!Object.hasOwn(signatureShapePaths, name)) {
    throw new Error(`Unknown Cojeev signature shape: ${name}`);
  }
  const tone = options.tone ?? 'pink';
  if (!Object.hasOwn(tones, tone)) {
    throw new Error(`Unknown Cojeev artwork tone: ${tone}`);
  }

  const rotation = degrees(options.rotation, 0);
  const shadowAngle = degrees(options.shadowAngle, 45);
  const echoAngle = degrees(options.echoAngle, -18);
  const filled = options.filled ?? true;
  const shadow = options.shadow ?? true;
  const echo = options.echo ?? true;

  const dx = Number((Math.cos((shadowAngle * Math.PI) / 180) * 9).toFixed(3));
  const dy = Number((Math.sin((shadowAngle * Math.PI) / 180) * 9).toFixed(3));

  const layers = [
    ...(shadow
      ? [
          {
            key: 'shadow',
            transform: `translate(${dx} ${dy}) rotate(${rotation} 50 50)`,
            filled,
            opacity: 0.18,
            width: 1.5,
          },
        ]
      : []),
    ...(echo
      ? [
          {
            key: 'echo',
            transform: `translate(9 -6) rotate(${degrees(rotation + echoAngle, 0)} 50 50)`,
            filled: false,
            opacity: 0.42,
            width: 0.85,
          },
        ]
      : []),
    {
      key: 'fill',
      transform: `rotate(${rotation} 50 50)`,
      filled,
      opacity: 1,
      width: 1.5,
    },
  ];

  return {
    name,
    tone,
    label: options.label,
    path: signatureShapePaths[name],
    layers,
  };
}

/** Una silueta dibujada, compartida por su cara, su sombra y su contorno trasero. */
export function ShapeArtwork({
  name,
  tone,
  rotation,
  filled,
  shadow,
  shadowAngle,
  echo,
  echoAngle,
  label,
  ambient = false,
  morphTo,
  morphDuration = 10,
  motionDelay = 0,
  className,
  ref,
  ...props
}) {
  const model = React.useMemo(
    () =>
      artworkModel({
        name,
        tone,
        rotation,
        filled,
        shadow,
        shadowAngle,
        echo,
        echoAngle,
        label,
      }),
    [name, tone, rotation, filled, shadow, shadowAngle, echo, echoAngle, label],
  );

  const host = React.useRef(null);
  const hostRef = React.useCallback(
    (element) => {
      host.current = element;
      return assignMotionRef(ref, element);
    },
    [ref],
  );

  const { quiet } = useChoreography();
  const { enabled, inView } = useMotionVisibility(host);
  const path = useMotionValue(model.path);
  const duration = cycleDuration(morphDuration);
  const delay = cycleDelay(motionDelay);

  React.useEffect(() => {
    const target =
      morphTo && Object.hasOwn(signatureShapePaths, morphTo)
        ? signatureShapePaths[morphTo]
        : model.path;

    if (quiet || !enabled || !inView || !ambient || target === model.path) {
      path.jump(model.path);
      return;
    }

    path.jump(model.path);
    return trackMotion(
      animate(path, [model.path, target, model.path], {
        duration,
        delay,
        ease: [...motionTokens.ease.settle],
        repeat: Infinity,
      }),
    );
  }, [ambient, model.path, duration, delay, morphTo, quiet, enabled, inView, path]);

  const paint = {
    fill: `var(--v-${model.tone}, ${tones[model.tone]})`,
    shadow: 'var(--ink-fixed, #111111)',
    echo: 'var(--v-text, #14171B)',
  };

  return (
    <svg
      {...props}
      ref={hostRef}
      data-slot="shape-artwork"
      data-shape={model.name}
      data-morph-to={ambient ? morphTo : undefined}
      data-ambient={ambient || undefined}
      data-tone={model.tone}
      data-quiet={quiet || !enabled || !inView ? 'true' : 'false'}
      className={cn('v-shape-artwork', className)}
      viewBox="-20 -20 140 140"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {model.layers.map((layer) => (
        <g
          key={layer.key}
          data-artwork-layer={layer.key}
          transform={layer.transform}
          opacity={layer.opacity}
        >
          <motion.path
            d={path}
            fill={layer.filled ? paint[layer.key] : 'none'}
            stroke={layer.filled ? 'none' : paint[layer.key]}
            strokeWidth={layer.width}
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  );
}
