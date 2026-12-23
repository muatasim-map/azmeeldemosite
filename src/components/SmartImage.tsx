import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { useResolvedMediaUrl } from '../repositories/mediaBlobStore';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  loading = 'lazy',
}: SmartImageProps) {
  const { url: resolvedSrc, resolving, missing } = useResolvedMediaUrl(src);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [resolvedSrc]);

  if (resolving) {
    return (
      <div
        className={`bg-[#E2E8F0] animate-pulse ${className}`}
        role="img"
        aria-label={alt}
      />
    );
  }

  if (!resolvedSrc || missing || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0E2247] via-[#1A438B] to-[#0E7490] text-white/90 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-7 h-7 mb-2 text-[#F58A27] opacity-90" strokeWidth={1.5} />
        <span className="text-xs font-medium leading-snug line-clamp-2 max-w-[180px]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-90'}`}
    />
  );
}
