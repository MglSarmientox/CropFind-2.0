import { ImageOff } from 'lucide-react';
import { useState } from 'react';

const isImageSource = (value) =>
  typeof value === 'string' &&
  (value.startsWith('data:image') || value.startsWith('http://') || value.startsWith('https://'));

/**
 * Renderiza una imagen tolerante a fallos.
 * Cascada: `src` → `fallbackSrc` (imagen de reemplazo) → marcador visual.
 * @param {object} props
 * @param {string} props.src             Imagen principal.
 * @param {string} [props.alt]
 * @param {string} [props.fallback]      Texto del marcador cuando no hay ninguna imagen usable.
 * @param {string} [props.fallbackSrc]   Imagen a intentar cuando `src` falla al cargar.
 * @param {(error: unknown) => void} [props.onError] Callback externo de error.
 */
export default function SafeImage({
  src,
  alt = '',
  className = '',
  fallback = 'Imagen no disponible',
  fallbackClassName = '',
  fallbackSrc,
  onError,
  ...props
}) {
  // 0 = imagen original, 1 = imagen de reemplazo, 2 = marcador visual.
  const [stage, setStage] = useState(0);
  const [lastSrc, setLastSrc] = useState(src);

  // Si la lista se recarga con otra URL, se reintenta desde el principio
  // en lugar de conservar un fallo ya detectado.
  if (lastSrc !== src) {
    setLastSrc(src);
    setStage(0);
  }

  const hasPrimary = isImageSource(src);
  const hasReplacement = isImageSource(fallbackSrc);

  const currentSrc =
    stage === 0 && hasPrimary ? src : stage === 1 && hasReplacement ? fallbackSrc : null;

  const handleError = (event) => {
    onError?.(event);
    setStage((prev) => (prev === 0 && hasReplacement ? 1 : 2));
  };

  if (!currentSrc) {
    return (
      <div className={`flex h-full w-full items-center justify-center gap-2 bg-stone-100 text-stone-400 ${fallbackClassName}`} aria-label={alt || 'Imagen no disponible'}>
        <ImageOff className="h-4 w-4 shrink-0" />
        <span className="truncate text-[10px] font-semibold">{fallback}</span>
      </div>
    );
  }

  return <img {...props} src={currentSrc} alt={alt} className={className} onError={handleError} />;
}
