import * as React from 'react';
import { animate, frameSteps, motionValue } from 'motion';
import { getMotionTime, isMotionClockFrozen, registerMotionClock } from '@/lib/cojeev-motion/clock';
import {
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  subscribeSettings,
} from '@/lib/cojeev-motion/settings';
import { useReducedMotion } from '@/lib/cojeev-motion/use-reduced-motion';

/** El ritmo compartido. Duraciones y stagger van en segundos, igual que la API de Motion. */
export const motionTokens = {
  spring: {
    responsive: { type: 'spring', stiffness: 360, damping: 32, mass: 0.85 },
    expressive: { type: 'spring', stiffness: 260, damping: 22, mass: 1 },
    gentle: { type: 'spring', stiffness: 180, damping: 28, mass: 1 },
  },
  ease: { enter: [0.2, 0.8, 0.2, 1], exit: [0.4, 0, 1, 1], settle: [0.2, 0.65, 0.25, 1] },
  duration: { quick: 0.16, enter: 0.32, exit: 0.18 },
  stagger: 0.035,
};

export function resolveChoreography(snapshot, reduced) {
  const quiet = reduced || snapshot.motion.mode === 'off' || snapshot.flow.variant === 'off';
  if (quiet) return { quiet, transition: { duration: 0, delay: 0 } };
  const speed = snapshot.flow.speed;
  const spring = ['jelly', 'rubber', 'drop', 'pebble'].includes(snapshot.flow.variant)
    ? motionTokens.spring.expressive
    : motionTokens.spring.responsive;
  return {
    quiet,
    transition: {
      ...spring,
      stiffness: spring.stiffness * speed * speed,
      damping: spring.damping * speed,
    },
  };
}

/** Suscripcion reactiva a los ajustes, para superficies reutilizables. */
export function useChoreography() {
  const snapshot = React.useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot,
  );
  const reduced = useReducedMotion();
  return React.useMemo(() => resolveChoreography(snapshot, reduced), [snapshot, reduced]);
}

export function trackMotion(controls) {
  let origin = getMotionTime() - controls.time * 1000;
  let frozen = isMotionClockFrozen();
  if (frozen) controls.pause();
  const release = registerMotionClock((time) => {
    if (time === null) {
      if (frozen) controls.play();
      frozen = false;
      return;
    }
    if (!frozen) {
      origin = time - controls.time * 1000;
      controls.pause();
      frozen = true;
    }
    controls.time = Math.max(0, time - origin) / 1000;
    if (controls.time >= controls.duration) controls.complete();
    frameSteps.update.process({
      delta: 0,
      timestamp: performance.now(),
      isProcessing: false,
    });
  });
  void controls.finished.then(release, release);
  return () => {
    release();
    controls.stop();
  };
}

/** Un spring interrumpible por escalar; los nuevos objetivos heredan valor y velocidad. */
export function createMotionLane(initial, render) {
  const value = motionValue(initial);
  const unsubscribe = value.on('change', render);
  let cancel = () => {};
  let generation = 0;

  const stop = () => {
    generation++;
    cancel();
    cancel = () => {};
    value.stop();
  };

  const jump = (target) => {
    stop();
    value.jump(target);
    render(target);
  };

  return {
    get: () => value.get(),
    jump,
    to(target, transition, complete) {
      stop();
      if (transition.duration === 0) {
        jump(target);
        complete?.();
        return;
      }
      const owner = generation;
      const controls = animate(value, target, {
        ...transition,
        autoplay: !isMotionClockFrozen(),
        onComplete: () => {
          if (generation === owner) complete?.();
        },
      });
      cancel = trackMotion(controls);
    },
    stop,
    dispose: () => {
      stop();
      unsubscribe();
      value.destroy();
    },
  };
}
