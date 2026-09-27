/** React 19 admite refs de callback que devuelven su propio teardown; los refs de objeto son mutables. */
export function assignMotionRef(ref, value) {
  if (typeof ref === 'function') {
    const cleanup = ref(value);
    return () => {
      if (typeof cleanup === 'function') cleanup();
      else ref(null);
    };
  }
  if (ref) ref.current = value;
  return () => {
    if (ref) ref.current = null;
  };
}
