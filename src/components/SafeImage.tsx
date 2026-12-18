import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { isSafeImageSrc } from '../utils/formatters';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel = 'HB MR Skin',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = src && isSafeImageSrc(src) ? src : '';

  if (!validSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#FBEFF3] via-[#FFF9FA] to-[#F3DDE6] flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <div className="w-11 h-11 rounded-full bg-white/90 border border-[#E7A1B5]/60 flex items-center justify-center mb-3 text-[#C9A36B]">
          <Sparkles className="w-5 h-5" strokeWidth={1.5} />
        </div>
        <span className="font-display text-lg font-semibold text-[#3E0F22] leading-snug">
          {fallbackLabel}
        </span>
        <span className="text-xs text-[#7D495C] mt-1">Palangkaraya</span>
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
