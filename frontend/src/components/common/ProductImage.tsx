import { useMemo } from 'react';
import { cn } from '@/utils/cn';

export interface ProductImageProps {
  seed: string;
  alt: string;
  color?: string;
  className?: string;
}

function initials(seed: string): string {
  return seed
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function ProductImage({ seed, alt, color = '#1f6850', className }: ProductImageProps) {
  const src = useMemo(() => {
    const label = initials(seed) || 'P';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="20" fill="${color}"/><text x="48" y="56" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="700" fill="#ffffff">${label}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, [seed, color]);

  return (
    <img
      src={src}
      alt={alt}
      className={cn('h-full w-full object-cover', className)}
      loading="lazy"
    />
  );
}