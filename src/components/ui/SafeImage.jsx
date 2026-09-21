import { ImageOff } from 'lucide-react';
import { useState } from 'react';

const isImageSource = (value) =>
  typeof value === 'string' &&
  (value.startsWith('data:image') || value.startsWith('http://') || value.startsWith('https://'));

export default function SafeImage({ src, alt = '', className = '', fallback = 'Imagen no disponible', fallbackClassName = '', ...props }) {
  const [failed, setFailed] = useState(false);

  if (!isImageSource(src) || failed) {
    return (
      <div className={`flex h-full w-full items-center justify-center gap-2 bg-stone-100 text-stone-400 ${fallbackClassName}`} aria-label={alt || 'Imagen no disponible'}>
        <ImageOff className="h-4 w-4 shrink-0" />
        <span className="truncate text-[10px] font-semibold">{fallback}</span>
      </div>
    );
  }

  return <img {...props} src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}
