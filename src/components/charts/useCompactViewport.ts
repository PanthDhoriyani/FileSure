import { useEffect, useState } from 'react';

/**
 * Tracks whether the viewport is narrow (< 640px) for responsive chart axis configuration.
 * Safely defaults to `false` when `window.matchMedia` is unavailable (e.g. SSR/jsdom).
 */
export function useCompactViewport(): boolean {
  const [isCompact, setIsCompact] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(max-width: 639px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia('(max-width: 639px)');
    const onChange = (event: MediaQueryListEvent) => setIsCompact(event.matches);
    setIsCompact(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return isCompact;
}
