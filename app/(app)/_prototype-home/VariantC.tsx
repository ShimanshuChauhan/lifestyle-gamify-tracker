// PROTOTYPE - throwaway. Variant C, "Journey map": every Day is a stage on a winding path. Today is the big stage
// at the top, played by tapping its Habit buttons for up to three stars; past Days trail below with their stars,
// Rest Days as camps and a chest at each week's end.
'use client';
import { Check, Coins, Flame, Heart, Package, Shield, ShieldOff, Star, Tent } from 'lucide-react';
import { STAT_STYLE } from '@/components/ui';
import { weekdayOf } from '@/lib/engine';
import { percent } from '@/lib/format';
import { dayRecords, dayStreak } from './derive';
import type { VariantProps } from './Prototype';

const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function VariantC({ s, onHabit, onBreak }: VariantProps) {
  const c = s.character;
  const days = dayRecords(s);
  const todayRec = days.at(-1);
  const past = days.slice(0, -1).reverse(); // newest first, trailing down the screen
  const done = s.today.habits.filter((h) => h.completed).length;
  const total = s.today.habits.length;
  const ratio = total ? done / total : 0;
  const stars = ratio >= 0.999 ? 3 : ratio >= 0.6 ? 2 : ratio > 0 ? 1 : 0;
  const hearts = 5;
  const heartFill = (c.hp / c.hpMax) * hearts;

  return (
    <div className="min-h-dvh pb-48 text-white">
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-[#4f46e5] via-[#7c3aed] to-[#db2777]" />
      <div className="fixed inset-0 -z-10 opacity-30 [background-image:radial-gradient(#fff_1px,transparent_1.5px)] [background-size:22px_22px]" />

      {/* HUD strip */}
      <header className="sticky top-0 z-20 flex items-center gap-2 bg-[#312e81]/80 px-3 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] backdrop-blur">
        <div className="fg grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-b from-amber-300 to-orange-500 text-lg text-white shadow-[0_3px_0_#9a3412] [text-shadow:0_2px_0_#9a3412]">
          {c.level}
        </div>
        <div className="min-w-0 flex-1">
          <div className="h-3.5 overflow-hidden rounded-full bg-black/30 ring-2 ring-black/20">
            <div
              className="h-full rounded-full bg-gradient-to-b from-lime-300 to-green-500 transition-all duration-500"
              style={{ width: `${(c.progress.xpIntoLevel / c.progress.xpForNextLevel) * 100}%` }}
            />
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
        <span className="fg flex items-center gap-1 rounded-full bg-black/25 px-2 py-1 text-sm">
          <Flame className="h-4 w-4 fill-orange-400 text-orange-300" /> {dayStreak(s)}
        </span>
        <span className="fg flex items-center gap-1 rounded-full bg-black/25 px-2 py-1 text-sm">
          <Coins className="h-4 w-4 text-yellow-300" /> {c.coins}
        </span>
      </header>

      {/* Today's stage */}
      <section className="px-4 pt-4">
        <div className="relative rounded-[28px] bg-white p-4 text-[#2e1065] shadow-[0_8px_0_#3b0764,0_20px_40px_rgba(0,0,0,.3)]">
          <div className="absolute -top-4 left-1/2 flex -translate-x-1/2 gap-1">
            {[1, 2, 3].map((i) => (
              <Star
                key={i}
                className={`transition-all duration-300 ${i === 2 ? 'h-10 w-10 -translate-y-1' : 'h-8 w-8'} ${
                  i <= stars ? 'p-pop fill-yellow-300 text-amber-500 drop-shadow-[0_2px_0_#b45309]' : 'fill-violet-200 text-violet-300'
                }`}
              />
            ))}
          </div>
          <div className="mt-4 text-center">
            <div className="text-xs font-bold uppercase tracking-wider text-violet-400">Stage {days.length} · Today</div>
            <div className="fg text-2xl">{stars === 3 ? 'Stage clear!' : `${done} of ${total} done`}</div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {s.today.habits.map((h, i) => {
              const style = STAT_STYLE[h.stat];
              const Icon = style.icon;
              const last = i === s.today.habits.length - 1 && s.today.habits.length % 2 === 1;
              return (
                <button
                  key={h.habitId}
                  onClick={(e) => onHabit(h.habitId, e.currentTarget)}
                  aria-pressed={h.completed}
                  className={`relative flex items-center gap-2 rounded-2xl p-2.5 text-left transition active:translate-y-1 ${last ? 'col-span-2' : ''} ${
                    h.completed ? 'bg-green-500 text-white shadow-[0_2px_0_#15803d]' : 'bg-violet-50 shadow-[0_5px_0_#ddd6fe]'
                  }`}
                >
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                    style={{ background: h.completed ? 'rgba(255,255,255,.25)' : `${style.hex}22` }}
                  >
                    {h.completed ? <Check className="h-6 w-6" strokeWidth={3} /> : <Icon className="h-6 w-6" style={{ color: style.hex }} />}
                  </span>
                  <span className="min-w-0">
                    <span className="fg block truncate text-[15px] leading-tight">{h.name}</span>
                    <span className={`text-[11px] ${h.completed ? 'text-white/85' : 'text-violet-400'}`}>
                      {h.week ? `${h.week.done}/${h.week.times} this week` : `+${h.xp} XP`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {s.today.commitments.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 border-t border-violet-100 pt-3">
              {s.today.commitments.map((v) => (
                <button
                  key={v.commitmentId}
                  onClick={() => onBreak(v.commitmentId)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${v.broken ? 'bg-rose-100 text-rose-600' : 'bg-sky-100 text-sky-700'}`}
                >
                  {v.broken ? <ShieldOff className="h-4 w-4" /> : <Shield className="h-4 w-4" />} {v.name}
                  <span className="font-normal opacity-60">{v.broken ? '· broken, undo' : '· holding'}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* The path so far */}
      <section className="relative mt-8 px-4">
        <div className="fg mb-2 text-center text-lg text-white/90 [text-shadow:0_2px_0_rgba(0,0,0,.25)]">
          Your journey · {percent(s.consistency)} kept over 30 Days
        </div>
        <ol className="relative">
          {past.map((d, i) => {
            const x = Math.sin(i * 0.9) * 34; // percent offset from centre
            const wd = weekdayOf(d.day);
            const chest = wd === 7;
            const prevX = Math.sin((i - 1) * 0.9) * 34;
            return (
              <li key={d.day} className="relative h-[76px]">
                {i > 0 && (
                  <svg className="absolute inset-x-0 -top-[38px] h-[76px] w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 76" aria-hidden>
                    <path d={`M${50 + prevX} 0 C ${50 + prevX} 38, ${50 + x} 38, ${50 + x} 76`} stroke="rgba(255,255,255,.35)" strokeWidth="1.4" strokeDasharray="2 3" fill="none" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + x}%` }}>
                  <DayNode d={d} />
                  <div className="mt-0.5 text-center text-[10px] font-bold text-white/70">
                    {WD[wd - 1]} {d.day.slice(8)}
                  </div>
                </div>
                {chest && (
                  <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${x > 0 ? 50 + x - 30 : 50 + x + 18}%` }}>
                    <WeekChest days={days.filter((o) => o.day <= d.day).slice(-7)} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {past.length === 0 && <div className="text-center text-sm text-white/70">Your path starts today.</div>}
      </section>
    </div>
  );
}

function DayNode({ d }: { d: ReturnType<typeof dayRecords>[number] }) {
  if (d.rest)
    return (
      <div className="grid h-12 w-12 place-items-center rounded-full bg-sky-300 shadow-[0_5px_0_#0369a1]">
        <Tent className="h-6 w-6 text-sky-900" />
      </div>
    );
  const colors = ['bg-zinc-400 shadow-[0_5px_0_#52525b]', 'bg-amber-400 shadow-[0_5px_0_#b45309]', 'bg-lime-400 shadow-[0_5px_0_#4d7c0f]', 'bg-yellow-300 shadow-[0_5px_0_#ca8a04]'];
  return (
    <div className={`relative grid h-12 w-12 place-items-center rounded-full ${colors[d.stars]}`}>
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

function WeekChest({ days }: { days: ReturnType<typeof dayRecords> }) {
  const counted = days.filter((d) => !d.rest);
  const earned = counted.reduce((n, d) => n + d.stars, 0);
  const open = counted.length > 0 && earned >= counted.length * 2;
  return (
    <div className={`flex flex-col items-center ${open ? 'p-float' : 'opacity-60'}`}>
      <div className={`grid h-10 w-10 place-items-center rounded-lg ${open ? 'bg-yellow-300 shadow-[0_4px_0_#a16207,0_0_20px_#fde047]' : 'bg-black/30'}`}>
        <Package className={`h-6 w-6 ${open ? 'text-amber-800' : 'text-white/60'}`} />
      </div>
      <span className="fg mt-0.5 text-[10px]">
        {earned}/{counted.length * 3}★
      </span>
    </div>
  );
}
