import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

type Size = { width: number; height: number };

/**
 * Tracks an element's rendered size with ResizeObserver so charts always get
 * explicit pixel dimensions instead of collapsing to 0.
 */
export function useMeasure<T extends HTMLElement>(): [RefObject<T>, Size] {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      setSize((previous) => (previous.width === width && previous.height === height ? previous : { width, height }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, size];
}
