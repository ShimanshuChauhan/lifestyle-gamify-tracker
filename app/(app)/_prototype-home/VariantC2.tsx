// PROTOTYPE - throwaway. Variant C2, "Climb": the map runs upward. You stand on today's stage with the rest of the
// week (locked) and its chest above you, so the goal is always in sight; past weeks fall away below as themed
// regions. Logging lives in a tray pinned in thumb reach, so the map is the whole screen.
'use client';
import { useEffect, useRef } from 'react';
import { Portrait } from '@/components/ui';
import { weekdayOf } from '@/lib/engine';
import { percent } from '@/lib/format';
import { Chest, DayNode, HabitTray, JourneyHud, WD, weeksOf } from './journey';
import type { VariantProps } from './Prototype';

const THEMES = [
  { name: 'Meadow', bg: 'linear-gradient(#bbf7d0,#4ade80)', blob: '#16a34a', ink: '#14532d' },
  { name: 'Dunes', bg: 'linear-gradient(#fef3c7,#fbbf24)', blob: '#d97706', ink: '#78350f' },
  { name: 'Frost', bg: 'linear-gradient(#e0f2fe,#7dd3fc)', blob: '#0284c7', ink: '#0c4a6e' },
  { name: 'Ember', bg: 'linear-gradient(#ffe4e6,#fb7185)', blob: '#e11d48', ink: '#881337' },
  { name: 'Grove', bg: 'linear-gradient(#ede9fe,#a78bfa)', blob: '#7c3aed', ink: '#3b0764' },
];

export function VariantC2(p: VariantProps) {
  const { s } = p;
  const weeks = weeksOf(s);
  const todayRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    todayRef.current?.scrollIntoView({ block: 'center' });
  }, []);
  let row = 0;

  return (
    <div className="min-h-dvh pb-[250px]">
      <JourneyHud s={s} className="bg-[#14532d]/85" />
      {[...weeks].reverse().map((w) => {
        const th = THEMES[w.index % THEMES.length];
        const open = w.stars >= w.chestAt && w.chestAt > 0;
        const isCurrent = w.days.some((d) => d.today);
        return (
          <section key={w.weekStart} className="relative overflow-hidden" style={{ background: th.bg }}>
            {/* scenery */}
            {Array.from({ length: 6 }).map((_, i) => (
              <span
                key={i}
                className="absolute rounded-full opacity-25"
                style={{ background: th.blob, width: 40 + ((i * 37) % 50), height: 26 + ((i * 23) % 30), left: `${(i * 41 + w.index * 13) % 92}%`, top: `${(i * 29 + 7) % 90}%` }}
              />
            ))}
            {/* week gate at the top end of the region */}
            <div className="relative flex items-center justify-between px-4 pb-1 pt-4">
              <div>
                <div className="fg text-xl" style={{ color: th.ink }}>
                  {isCurrent ? 'This week' : `${th.name} · wk of ${w.weekStart.slice(5)}`}
                </div>
                <div className="text-[11px] font-bold" style={{ color: th.ink, opacity: 0.7 }}>
                  {w.stars}/{w.maxStars}★ · chest at {w.chestAt}★
                </div>
              </div>
              <Chest stars={w.stars} need={w.chestAt} max={w.maxStars} open={open} size={48} ink={th.ink} />
            </div>
            <ol className="relative">
              {[...w.days].reverse().map((d) => {
                const i = row++;
                const x = Math.sin(i * 0.95) * 30;
                const prevX = Math.sin((i - 1) * 0.95) * 30;
                return (
                  <li key={d.day} className="relative h-[86px]">
                    {i > 0 && (
                      <svg className="absolute inset-x-0 -top-[43px] h-[86px] w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 86" aria-hidden>
                        <path d={`M${50 + prevX} 0 C ${50 + prevX} 43, ${50 + x} 43, ${50 + x} 86`} stroke="rgba(255,255,255,.85)" strokeWidth="10" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" opacity=".55" />
                      </svg>
                    )}
                    <div ref={d.today ? todayRef : undefined} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + x}%` }}>
                      {d.today ? (
                        <div className="relative">
                          <div className="p-pulse rounded-full">
                            <DayNode d={d} size={64} />
                          </div>
                          <div className="p-float absolute -top-16 left-1/2 -translate-x-1/2 drop-shadow-[0_6px_4px_rgba(0,0,0,.25)]">
                            <Portrait size={52} exhausted={s.character.exhausted} />
                          </div>
                        </div>
                      ) : (
                        <DayNode d={d} />
                      )}
                      <div className="mt-1 text-center text-[10px] font-bold" style={{ color: th.ink }}>
                        {d.today ? 'TODAY' : `${WD[weekdayOf(d.day) - 1]} ${d.day.slice(8)}`}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      <div className="bg-[#14532d] px-4 py-6 text-center text-sm text-white/80">
        Start of your journey · {percent(s.consistency)} kept over 30 Days
      </div>
      <HabitTray {...p} />
    </div>
  );
}
