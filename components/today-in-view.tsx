'use client';
import { useLayoutEffect, useRef } from 'react';

/** A scrolling frame that opens with the element marked `data-today` in the middle. */
export function TodayInView({ className, children }: { className?: string; children: React.ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = frame.current;
    const today = el?.querySelector('[data-today]');
    if (!el || !today) return;
    const a = today.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    el.scrollTop += a.top - b.top - (el.clientHeight - a.height) / 2;
  }, []);
  return (
    <div ref={frame} className={className}>
      {children}
    </div>
  );
}
