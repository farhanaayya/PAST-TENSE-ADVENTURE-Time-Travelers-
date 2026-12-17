import { useState } from 'react';
import { Clock } from 'lucide-react';

interface GameImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function GameImage({ src, alt, className = '', fallbackLabel }: GameImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sky-100 via-slate-100 to-amber-50 text-slate-600 p-6 ${className}`}
      >
        <Clock className="w-10 h-10 text-sky-600 mb-2" aria-hidden="true" />
        <span className="text-sm font-semibold text-slate-700 text-center">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
