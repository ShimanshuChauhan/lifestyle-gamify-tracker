// PROTOTYPE - throwaway. Pieces shared by the round-2 journey-map variants (C, C2, C3, C4).
'use client';
import { Check, Coins, Flame, Heart, Lock, Package, Shield, ShieldOff, Star, Tent } from 'lucide-react';
import { STAT_STYLE } from '@/components/ui';
import { addDays, weekStartOf, type Day, type Snapshot } from '@/lib/engine';
import { dayRecords, dayStreak } from './derive';
import type { VariantProps } from './Prototype';

export type DayRec = ReturnType<typeof dayRecords>[number];
export const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Today's stars from today's Habits: 1 for any, 2 for 60%, 3 for all. */
export function todayStars(s: Snapshot) {
  const total = s.today.habits.length;
  const done = s.today.habits.filter((h) => h.completed).length;
  const r = total ? done / total : 0;
  return { done, total, stars: r >= 0.999 ? 3 : r >= 0.6 ? 2 : r > 0 ? 1 : 0 };
}

/** Days grouped into Monday-start weeks, oldest first; the current week is padded with locked future Days. */
export function weeksOf(s: Snapshot) {
  const days = dayRecords(s);
  const today = s.today.day;
  const t = todayStars(s);
  days[days.length - 1] = { ...days[days.length - 1], stars: t.stars };
  const byWeek = new Map<Day, (DayRec & { future?: boolean; today?: boolean })[]>();
  for (const d of days) {
    const ws = weekStartOf(d.day);
    byWeek.set(ws, [...(byWeek.get(ws) ?? []), { ...d, today: d.day === today }]);
  }
  const current = byWeek.get(weekStartOf(today))!;
  for (let d = addDays(today, 1); d < addDays(weekStartOf(today), 7); d = addDays(d, 1)) {
    current.push({ day: d, done: 0, due: 0, rest: false, stars: 0, future: true });
  }
  return [...byWeek.entries()].map(([weekStart, list], i) => {
    const counted = list.filter((d) => !d.rest && !d.future);
    const stars = counted.reduce((n, d) => n + d.stars, 0);
    const full = list.length === 7;
    return { weekStart, days: list, stars, maxStars: list.filter((d) => !d.rest).length * 3, chestAt: list.filter((d) => !d.rest).length * 2, full, index: i };
  });
}

export function JourneyHud({ s, className = '' }: { s: Snapshot; className?: string }) {
  const c = s.character;
  const hearts = 5;
  const heartFill = (c.hp / c.hpMax) * hearts;
  return (
    <header className={`sticky top-0 z-20 flex items-center gap-2 px-3 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] backdrop-blur ${className || 'bg-[#312e81]/80'}`}>
      <div className="fg grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-b from-amber-300 to-orange-500 text-lg text-white shadow-[0_3px_0_#9a3412] [text-shadow:0_2px_0_#9a3412]">
        {c.level}
      </div>
      <div className="min-w-0 flex-1">
        <div className="h-3.5 overflow-hidden rounded-full bg-black/30 ring-2 ring-black/20">
          <div className="h-full rounded-full bg-gradient-to-b from-lime-300 to-green-500 transition-all duration-500" style={{ width: `${(c.progress.xpIntoLevel / c.progress.xpForNextLevel) * 100}%` }} />
        </div>
        <div className="mt-1 flex items-center gap-0.5">
          {Array.from({ length: hearts }).map((_, i) => {
            const f = Math.max(0, Math.min(1, heartFill - i));
            return (
              <span key={i} className="relative h-4 w-4">
                <Heart className="absolute h-4 w-4 fill-black/30 text-black/30" />
                <span className="absolute inset-0 overflow-hidden" style={{ width: `${f * 100}%` }}>
                  <Heart className="h-4 w-4 fill-rose-500 text-rose-600" />
                </span>
              </span>
            );
          })}
          {c.exhausted && <span className="fg ml-1 text-[11px] text-rose-200">Exhausted</span>}
        </div>
      </div>
      <span className="fg flex items-center gap-1 rounded-full bg-black/25 px-2 py-1 text-sm text-white">
        <Flame className="h-4 w-4 fill-orange-400 text-orange-300" /> {dayStreak(s)}
      </span>
      <span className="fg flex items-center gap-1 rounded-full bg-black/25 px-2 py-1 text-sm text-white">
        <Coins className="h-4 w-4 text-yellow-300" /> {c.coins}
      </span>
    </header>
  );
}

export function DayNode({ d, size = 48 }: { d: DayRec & { future?: boolean }; size?: number }) {
  const style = { width: size, height: size };
  if (d.future)
    return (
      <div style={style} className="grid place-items-center rounded-full bg-white/20 shadow-[0_5px_0_rgba(0,0,0,.2)] ring-2 ring-white/30">
        <Lock className="h-5 w-5 text-white/70" />
      </div>
    );
  if (d.rest)
    return (
      <div style={style} className="grid place-items-center rounded-full bg-sky-300 shadow-[0_5px_0_#0369a1]">
        <Tent className="h-6 w-6 text-sky-900" />
      </div>
    );
  const colors = ['bg-zinc-400 shadow-[0_5px_0_#52525b]', 'bg-amber-400 shadow-[0_5px_0_#b45309]', 'bg-lime-400 shadow-[0_5px_0_#4d7c0f]', 'bg-yellow-300 shadow-[0_5px_0_#ca8a04]'];
  return (
    <div style={style} className={`relative grid place-items-center rounded-full ${colors[d.stars]}`}>
      <span className="fg text-sm text-black/60">
        {d.done}/{d.due}
      </span>
      <div className="absolute -top-2.5 flex">
        {[1, 2, 3].map((i) => (
          <Star key={i} className={`h-3.5 w-3.5 ${i <= d.stars ? 'fill-yellow-300 text-amber-600' : 'fill-black/25 text-transparent'}`} />
        ))}
      </div>
    </div>
  );
}

export function Chest({ stars, need, max, open, size = 40, ink = '#fff' }: { stars: number; need: number; max: number; open: boolean; size?: number; ink?: string }) {
  return (
    <div className={`flex flex-col items-center ${open ? 'p-float' : ''}`}>
      <div
        style={{ width: size, height: size }}
        className={`grid place-items-center rounded-lg ${open ? 'bg-yellow-300 shadow-[0_4px_0_#a16207,0_0_20px_#fde047]' : 'bg-black/30 ring-2 ring-white/20'}`}
      >
        <Package className={`${open ? 'text-amber-800' : 'text-white/60'}`} style={{ width: size * 0.6, height: size * 0.6 }} />
      </div>
      <span className="fg mt-0.5 text-[10px]" style={{ color: ink }}>
        {open ? 'Opened' : `${stars}/${need}★`}
      </span>
      <span className="sr-only">of {max}</span>
    </div>
  );
}

/** Today's Habits as chunky buttons in a tray pinned above the tab bar, thumb-reachable. */
export function HabitTray({ s, onHabit, onBreak, title }: VariantProps & { title?: React.ReactNode }) {
  const t = todayStars(s);
  return (
    <div className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-md px-2">
      <div className="rounded-t-[26px] bg-white px-3 pb-3 pt-2.5 text-[#2e1065] shadow-[0_-10px_30px_rgba(0,0,0,.25)]">
        <div className="mb-2 flex items-center justify-between">
          <div className="fg text-lg">{title ?? (t.stars === 3 ? 'Stage clear!' : `Today · ${t.done}/${t.total}`)}</div>
          <div className="flex">
            {[1, 2, 3].map((i) => (
              <Star key={i} className={`h-6 w-6 ${i <= t.stars ? 'p-pop fill-yellow-300 text-amber-500' : 'fill-violet-100 text-violet-200'}`} />
            ))}
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {s.today.habits.map((h) => {
            const st = STAT_STYLE[h.stat];
            const Icon = st.icon;
            return (
              <button
                key={h.habitId}
                onClick={(e) => onHabit(h.habitId, e.currentTarget)}
                aria-pressed={h.completed}
                className="flex w-[64px] shrink-0 flex-col items-center gap-1 active:scale-95"
              >
                <span
                  className={`grid h-14 w-14 place-items-center rounded-2xl transition ${h.completed ? 'translate-y-1 bg-green-500 shadow-[0_1px_0_#15803d]' : 'shadow-[0_5px_0_#ddd6fe]'}`}
                  style={h.completed ? undefined : { background: `${st.hex}1f` }}
                >
                  {h.completed ? <Check className="h-7 w-7 text-white" strokeWidth={3} /> : <Icon className="h-7 w-7" style={{ color: st.hex }} />}
                </span>
                <span className="line-clamp-1 w-full text-center text-[10px] font-bold leading-tight">{h.name}</span>
                <span className="fg text-[10px] text-violet-400">{h.week ? `${h.week.done}/${h.week.times} wk` : `+${h.xp}`}</span>
              </button>
            );
          })}
          {s.today.commitments.map((v) => (
            <button key={v.commitmentId} onClick={() => onBreak(v.commitmentId)} className="flex w-[64px] shrink-0 flex-col items-center gap-1" aria-pressed={v.broken}>
              <span className={`grid h-14 w-14 place-items-center rounded-2xl ${v.broken ? 'bg-rose-100' : 'bg-sky-100'}`}>
                {v.broken ? <ShieldOff className="h-7 w-7 text-rose-500" /> : <Shield className="h-7 w-7 text-sky-600" />}
              </span>
              <span className="line-clamp-1 w-full text-center text-[10px] font-bold leading-tight">{v.name}</span>
              <span className="text-[10px] text-violet-400">{v.broken ? 'broken' : 'holding'}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
