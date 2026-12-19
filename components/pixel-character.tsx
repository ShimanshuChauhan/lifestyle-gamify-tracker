'use client';
import { useEffect, useRef } from 'react';
import type { Snapshot } from '@/lib/engine';
import { moodOf } from '@/lib/format';
import { lightingOf } from '@/lib/lighting';
import { isoCharacter } from './room/iso-char';

/** The room's Character, standing idle and blinking; its pose follows HP like in the room. */
export function PixelCharacter({ snapshot, scale = 2 }: { snapshot: Snapshot; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const mood = moodOf(snapshot.character.hp, snapshot.character.exhausted);
  useEffect(() => {
    const draw = (t: number) => {
      const c = ref.current?.getContext('2d');
      if (!c) return;
      c.clearRect(0, 0, 40, 36);
      isoCharacter(c, { t, light: lightingOf({ timeOfDay: 'day', from: 'day', blend: 1 }), present: {}, done: {}, calendar: false, poster: false, board: 0, mood, char: { x: 20, y: 34, moving: false, acting: null, actT: 0 } });
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(0);
      return;
    }
    let raf = 0;
    const tick = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mood]);
  return <canvas ref={ref} width={40} height={36} className="pixelated" style={{ width: 40 * scale, height: 36 * scale }} aria-label="Character" />;
}
