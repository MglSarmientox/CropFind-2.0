import { useEffect, useState, useSyncExternalStore } from 'react';
import { getServerSettingsSnapshot, getSettingsSnapshot, subscribeSettings } from '@/lib/cojeev-motion/settings';

function subscribePreferences(listener) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', listener);
  document.addEventListener('visibilitychange', listener);
  return () => {
    media.removeEventListener('change', listener);
    document.removeEventListener('visibilitychange', listener);
  };
}

function readPreferences() {
  return (
    document.visibilityState === 'visible' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Un limite de quietud compartido para los efectos opcionales del landing. */
export function useMotionVisibility(ref, mountedElement) {
  const { motion, flow } = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot,
  );
  const permitted = useSyncExternalStore(subscribePreferences, readPreferences, () => false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = mountedElement ?? ref.current;
    if (!element) {
      setInView(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.1,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, mountedElement]);

  return { enabled: permitted && motion.mode !== 'off' && flow.variant !== 'off', inView };
}
