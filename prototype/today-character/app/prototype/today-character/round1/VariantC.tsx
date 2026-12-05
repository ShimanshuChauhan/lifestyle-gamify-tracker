// PROTOTYPE - throwaway. ROUND 1 (rejected 2026-12-05: generic, cluttered, not game enough). Variant C: "Stat sheet".
// No separate Character screen: Today *is* the character sheet. Habits are grouped under their Stat, and the
// Stat's level bar is the section header, so every tap visibly grows a Stat. Yesterday and Today are both
// on screen at once (two check boxes per row) instead of a day switch.
'use client';
import { useState } from 'react';
import { Check, ChevronDown, Coins, Flame, Heart, Sparkles } from 'lucide-react';
import { CONFIG, STATS, type DayKey, type Game, type Stat } from '../game';
import { Bar, Portrait, STAT_STYLE, StatIcon, pct, signed } from '../ui';

export const name = 'Stat sheet';

export function VariantC({ game }: { game: Game }) {
  const [open, setOpen] = useState(false);
  const { d, event } = game;

  return (
    <div className="min-h-dvh bg-[#f6f3ee] pb-40 text-stone-900">
      {/* Character banner, expands in place */}
      <header className="sticky top-0 z-20 bg-[#f6f3ee]/95 px-4 pb-2 pt-4 backdrop-blur">
        <button onClick={() => setOpen((o) => !o)} className="w-full rounded-2xl bg-white p-3 text-left shadow-sm ring-1 ring-stone-200">
          <div className="flex items-center gap-3">
            <Portrait size={open ? 72 : 40} exhausted={d.exhausted} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold">Level {d.level.level}</span>
                <span className="text-xs text-stone-500">
                  {d.level.into}/{d.level.need} XP
                </span>
                {d.exhausted && <span className="rounded-full bg-rose-100 px-2 text-[10px] font-semibold text-rose-700">Exhausted</span>}
              </div>
              <Bar pct={d.level.pct} fill="bg-stone-800" track="bg-stone-200" className="mt-1 h-1.5" />
            </div>
            <div className="flex flex-col items-end gap-1 text-xs font-semibold tabular-nums">
              <span className="flex items-center gap-1 text-rose-600">
                <Heart className="h-3.5 w-3.5 fill-current" /> {d.hp}
              </span>
              <span className="flex items-center gap-1 text-amber-600">
                <Coins className="h-3.5 w-3.5" /> {d.coins}
              </span>
            </div>
            <ChevronDown className={`h-4 w-4 text-stone-400 transition ${open ? 'rotate-180' : ''}`} />
          </div>
          {open && (
            <div className="mt-3 space-y-2 border-t border-stone-100 pt-3 text-xs text-stone-600">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                <Bar pct={d.hp / 100} fill="bg-rose-500" track="bg-stone-200" className="h-2" />
                <span className="w-14 text-right tabular-nums">{d.hp}/100 HP</span>
              </div>
              <p>
                {d.exhausted
                  ? `Exhausted: Coins earned are halved until HP is back to ${CONFIG.hp.exhaustedRecoverAt}.`
                  : `HP is your short-term mood: −${CONFIG.hp.broken} per broken Commitment, −${CONFIG.hp.missedTarget} per missed Target, +${CONFIG.hp.completionHeal} per Habit.`}
              </p>
              <div className="flex justify-between">
                <span>Total XP {d.totalXp.toLocaleString()}</span>
                <span>Consistency {pct(d.consistency)}</span>
              </div>
            </div>
          )}
        </button>
        <div className="mt-2 flex justify-end gap-1 pr-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
          <span className="w-10 text-center">{d.days.yesterday.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
          <span className="w-12 text-center text-stone-600">Today</span>
        </div>
      </header>

      <main className="space-y-3 px-4">
        {STATS.map((stat) => (
          <StatSection key={stat} stat={stat} game={game} />
        ))}
      </main>

      {event?.levelUp && (
        <div key={event.id} className="anim-toast pointer-events-none fixed inset-x-0 top-24 z-40 flex justify-center">
          <span className="rounded-full bg-stone-900 px-5 py-2 text-sm font-bold text-yellow-300 shadow-xl">Level up · Level {event.levelUp}</span>
        </div>
      )}
    </div>
  );
}

function StatSection({ stat, game }: { stat: Stat; game: Game }) {
  const { d, event } = game;
  const s = STAT_STYLE[stat];
  const lv = d.statLevels[stat];
  const habits = d.habits.filter((h) => h.stat === stat);
  const commitments = stat === 'Discipline' ? d.commitments : [];
  const hit = event && event.stat === stat;

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200">
      <div key={hit ? event.id : 'x'} className={`relative px-4 pb-2.5 pt-3 ${s.soft} ${hit && event.xp > 0 ? 'anim-glow' : ''}`}>
        <div className="flex items-center gap-2">
          <span className={`flex h-7 w-7 items-center justify-center rounded-lg bg-white ${s.text}`}>
            <StatIcon stat={stat} />
          </span>
          <span className="font-semibold">{stat}</span>
          <span className={`text-xs font-bold ${s.text}`}>Lv {lv.level}</span>
          <span className="ml-auto text-[11px] tabular-nums text-stone-500">
            {lv.into}/{lv.need}
          </span>
        </div>
        <Bar pct={lv.pct} fill={s.bg} track="bg-white" className="mt-2 h-2" />
        {hit && event.xp !== 0 && (
          <span className={`anim-float pointer-events-none absolute right-4 top-1 text-sm font-black ${event.xp > 0 ? s.text : 'text-stone-400'}`}>
            {signed(event.xp)} XP{event.coins ? ` · ${signed(event.coins)}c` : ''}
          </span>
        )}
        {hit && event.statLevelUp && <span className="absolute left-1/2 top-1 -translate-x-1/2 text-xs font-black text-yellow-600">Lv {event.statLevelUp}!</span>}
      </div>

      <ul className="divide-y divide-stone-100">
        {habits.map((h) => (
          <li key={h.id} className="flex items-center gap-2 py-2.5 pl-4 pr-2">
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium leading-tight">{h.name}</div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-stone-500">
                <span>{h.weeklyTimes ? `${h.weekCount}/${h.weeklyTimes} this week` : 'Daily'}</span>
                <span>· {h.difficulty} +{h.xpValue}</span>
                {h.streak > 0 && (
                  <span className="flex items-center gap-0.5 text-orange-500">
                    <Flame className="h-3 w-3" />
                    {h.streak}
                  </span>
                )}
                {h.consistency !== null && <span>· {pct(h.consistency)}</span>}
              </div>
              {h.hint && <div className="text-[10px] italic text-stone-400">{h.hint} → use the {d.days.yesterday.toLocaleDateString('en-GB', { weekday: 'short' })} box</div>}
            </div>
            <DayBox done={h.done.yesterday} color={s.bg} small onClick={() => game.toggleHabit('yesterday', h.id)} />
            <DayBox done={h.done.today} color={s.bg} onClick={() => game.toggleHabit('today', h.id)} />
          </li>
        ))}
        {commitments.map((c) => (
          <li key={c.id} className="flex items-center gap-2 py-2.5 pl-4 pr-2">
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium leading-tight">{c.name}</div>
              <div className="mt-0.5 text-[11px] text-stone-500">
                Commitment · {c.scheduleLabel} · kept unless you tap <b>✕</b>
              </div>
            </div>
            {(['yesterday', 'today'] as DayKey[]).map((day) => (
              <BrokeBox key={day} small={day === 'yesterday'} applies={c.applies[day]} broken={c.broken[day]} onClick={() => game.toggleBroken(day, c.id)} />
            ))}
          </li>
        ))}
        {habits.length === 0 && commitments.length === 0 && <li className="px-4 py-3 text-xs text-stone-400">No Habits feed {stat} yet.</li>}
      </ul>
    </section>
  );
}

function DayBox({ done, color, small, onClick }: { done: boolean; color: string; small?: boolean; onClick: () => void }) {
  const box = small ? 'h-8 w-8 rounded-lg' : 'h-11 w-11 rounded-xl';
  return (
    <span className={`flex ${small ? 'w-10' : 'w-12'} justify-center`}>
      <button
        key={`${done}`}
        onClick={onClick}
        className={`anim-pop flex items-center justify-center border-2 transition ${box} ${done ? `${color} border-transparent text-white` : 'border-stone-300 bg-white text-transparent'} ${small && !done ? 'border-dashed' : ''}`}
      >
        <Check className={small ? 'h-4 w-4' : 'h-6 w-6'} strokeWidth={3} />
      </button>
    </span>
  );
}

function BrokeBox({ applies, broken, small, onClick }: { applies: boolean; broken: boolean; small?: boolean; onClick: () => void }) {
  const box = small ? 'h-8 w-8 rounded-lg text-sm' : 'h-11 w-11 rounded-xl text-lg';
  return (
    <span className={`flex ${small ? 'w-10' : 'w-12'} justify-center`}>
      {applies ? (
        <button
          key={`${broken}`}
          onClick={onClick}
          className={`anim-pop flex items-center justify-center border-2 font-bold ${box} ${broken ? 'border-transparent bg-rose-500 text-white' : 'border-sky-200 bg-sky-50 text-sky-300'}`}
          title={broken ? 'Broken: tap to undo' : 'Kept: tap if broken'}
        >
          {broken ? '✕' : <Sparkles className="h-4 w-4" />}
        </button>
      ) : (
        <span className={`flex items-center justify-center text-[10px] text-stone-300 ${box}`}>off</span>
      )}
    </span>
  );
}
