// PROTOTYPE - throwaway. ROUND 1 (rejected 2026-12-05: generic, cluttered, not game enough). Variant A: "Checklist + HUD".
// List-first Today screen, sticky status strip on top, Character is its own tab in a bottom tab bar.
'use client';
import { useState } from 'react';
import { Check, Coins, Flame, Heart, LayoutList, Settings2, ShoppingBag, Sparkles, TrendingUp, User, Undo2 } from 'lucide-react';
import { CONFIG, STATS, type DayKey, type Game } from '../game';
import { Bar, DifficultyPips, Portrait, STAT_STYLE, StatIcon, pct, signed } from '../ui';

export const name = 'Checklist + HUD';

export function VariantA({ game }: { game: Game }) {
  const [tab, setTab] = useState<'today' | 'character'>('today');
  const [day, setDay] = useState<DayKey>('today');
  const { d } = game;

  return (
    <div className="min-h-dvh bg-slate-50 pb-40 text-slate-900">
      {/* Status strip */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 pb-3 pt-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <button onClick={() => setTab('character')} className="relative shrink-0">
            <Portrait size={44} exhausted={d.exhausted} />
            <span className="absolute -bottom-1 -right-1 rounded-full bg-indigo-600 px-1.5 text-[10px] font-bold text-white ring-2 ring-white">
              {d.level.level}
            </span>
          </button>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
              <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
              <Bar pct={d.hp / CONFIG.hp.max} fill={d.hp < 30 ? 'bg-rose-600' : 'bg-rose-500'} className="h-2" />
              <span className="w-12 text-right tabular-nums text-slate-700">{d.hp}/100</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              <Bar pct={d.level.pct} fill="bg-indigo-500" className="h-2" />
              <span className="w-12 text-right tabular-nums text-slate-700">Lv {d.level.level}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-700">
            <Coins className="h-4 w-4" />
            <span className="tabular-nums">{d.coins}</span>
          </div>
        </div>
        {d.exhausted && (
          <p className="mt-2 rounded-lg bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
            Exhausted: Coin earnings are halved until HP is back to {CONFIG.hp.exhaustedRecoverAt}. Each Habit heals {CONFIG.hp.completionHeal}.
          </p>
        )}
      </header>

      {tab === 'today' ? <Today game={game} day={day} setDay={setDay} /> : <Character game={game} />}

      <Toast game={game} />

      {/* Tab bar */}
      <nav className="fixed bottom-0 left-1/2 z-30 grid w-full max-w-md -translate-x-1/2 grid-cols-5 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        {[
          { key: 'today', label: 'Today', icon: LayoutList },
          { key: 'character', label: 'Character', icon: User },
          { key: 'shop', label: 'Shop', icon: ShoppingBag },
          { key: 'progress', label: 'Progress', icon: TrendingUp },
          { key: 'manage', label: 'Manage', icon: Settings2 },
        ].map((t) => {
          const active = tab === t.key;
          const enabled = t.key === 'today' || t.key === 'character';
          return (
            <button
              key={t.key}
              disabled={!enabled}
              onClick={() => enabled && setTab(t.key as 'today' | 'character')}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium ${active ? 'text-indigo-600' : 'text-slate-400'} ${enabled ? '' : 'opacity-40'}`}
            >
              <t.icon className="h-5 w-5" />
              {t.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function Today({ game, day, setDay }: { game: Game; day: DayKey; setDay: (d: DayKey) => void }) {
  const { d } = game;
  const doneCount = d.habits.filter((h) => h.done[day]).length;
  return (
    <main className="space-y-5 px-4 pt-4">
      <div className="flex rounded-xl bg-slate-200/70 p-1 text-sm font-medium">
        {(['yesterday', 'today'] as DayKey[]).map((k) => (
          <button
            key={k}
            onClick={() => setDay(k)}
            className={`flex-1 rounded-lg py-1.5 transition ${day === k ? 'bg-white shadow-sm' : 'text-slate-500'}`}
          >
            {k === 'today' ? 'Today' : 'Yesterday'} <span className="text-xs font-normal text-slate-400">· {d.days[k].toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}</span>
          </button>
        ))}
      </div>

      <section>
        <div className="mb-2 flex items-baseline justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Habits</h2>
          <span className="text-xs text-slate-400">
            {doneCount}/{d.habits.length} done
          </span>
        </div>
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {d.habits.map((h) => {
            const done = h.done[day];
            const s = STAT_STYLE[h.stat];
            return (
              <li key={h.id}>
                <button
                  onClick={() => game.toggleHabit(day, h.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-slate-50 ${done ? 'bg-slate-50/60' : ''}`}
                >
                  <span
                    key={`${done}`}
                    className={`anim-pop flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition ${
                      done ? `${s.bg} border-transparent text-white` : 'border-slate-300 text-transparent'
                    }`}
                  >
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-medium ${done ? 'text-slate-400 line-through decoration-slate-300' : ''}`}>{h.name}</span>
                    <span className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                      <span className={`flex items-center gap-1 ${s.text}`}>
                        <StatIcon stat={h.stat} className="h-3.5 w-3.5" />
                        {h.stat}
                      </span>
                      <DifficultyPips difficulty={h.difficulty} className="text-slate-400" />
                      <span>{h.weeklyTimes ? `${h.weekCount}/${h.weeklyTimes} this week` : 'Daily'}</span>
                      {h.hint && day === 'today' && <span className="text-slate-400">· {h.hint}</span>}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-0.5 text-xs">
                    <span className={`font-semibold tabular-nums ${done ? 'text-indigo-500' : 'text-slate-300'}`}>+{h.xpValue} XP</span>
                    {h.streak > 0 && (
                      <span className="flex items-center gap-0.5 text-orange-500">
                        <Flame className="h-3 w-3" />
                        {h.streak}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Commitments</h2>
        <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {d.commitments.map((c) => {
            const applies = c.applies[day];
            const broken = c.broken[day];
            return (
              <li key={c.id} className="flex items-center gap-3 px-4 py-3.5">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full ${broken ? 'bg-rose-100 text-rose-600' : 'bg-sky-100 text-sky-600'}`}>
                  <StatIcon stat="Discipline" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block font-medium ${applies ? '' : 'text-slate-400'}`}>{c.name}</span>
                  <span className="text-xs text-slate-500">
                    {!applies
                      ? `${c.scheduleLabel} only · not today`
                      : broken
                        ? `Broken · −${CONFIG.hp.broken} HP`
                        : `Kept so far · +${CONFIG.commitmentKept.xp} XP when the Day closes`}
                  </span>
                </span>
                {applies &&
                  (broken ? (
                    <button onClick={() => game.toggleBroken(day, c.id)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100">
                      <Undo2 className="h-3.5 w-3.5" /> Undo
                    </button>
                  ) : (
                    <button onClick={() => game.toggleBroken(day, c.id)} className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 active:bg-rose-50">
                      Broke it
                    </button>
                  ))}
              </li>
            );
          })}
        </ul>
      </section>

      <p className="px-1 text-center text-xs text-slate-400">Consistency (30 days): {pct(d.consistency)}</p>
    </main>
  );
}

function Character({ game }: { game: Game }) {
  const { d } = game;
  return (
    <main className="space-y-4 px-4 pt-6">
      <div className="flex flex-col items-center text-center">
        <Portrait size={112} exhausted={d.exhausted} />
        <h1 className="mt-3 text-2xl font-bold">Level {d.level.level}</h1>
        <p className="text-sm text-slate-500">
          {d.totalXp.toLocaleString()} XP total · {d.level.need - d.level.into} XP to Level {d.level.level + 1}
        </p>
        <Bar pct={d.level.pct} fill="bg-indigo-500" className="mt-3 h-2.5" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" /> HP
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums">{d.hp}</div>
          <Bar pct={d.hp / 100} fill="bg-rose-500" className="mt-2 h-1.5" />
          <p className="mt-2 text-[11px] leading-snug text-slate-400">{d.exhausted ? 'Exhausted · Coins halved' : 'Short-term mood'}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Coins className="h-4 w-4 text-amber-500" /> Coins
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums">{d.coins}</div>
          <p className="mt-2 text-[11px] leading-snug text-slate-400">Spend in the Shop. Never lowers XP.</p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Stats</h2>
        <ul className="space-y-4">
          {STATS.map((stat) => {
            const s = STAT_STYLE[stat];
            const lv = d.statLevels[stat];
            return (
              <li key={stat} className="flex items-center gap-3">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${s.soft} ${s.text}`}>
                  <StatIcon stat={stat} className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium">{stat}</span>
                    <span className="text-xs text-slate-500">
                      Lv <b className="text-slate-800">{lv.level}</b> · {lv.into}/{lv.need}
                    </span>
                  </div>
                  <Bar pct={lv.pct} fill={s.bg} className="mt-1.5 h-2" />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}

function Toast({ game }: { game: Game }) {
  const e = game.event;
  if (!e) return null;
  const negative = e.kind === 'undo' || e.kind === 'broken';
  return (
    <div key={e.id} className="anim-toast pointer-events-none fixed bottom-32 left-1/2 z-40 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2">
      <div className={`rounded-2xl px-4 py-3 text-sm shadow-lg ${negative ? 'bg-slate-800 text-white' : 'bg-indigo-600 text-white'}`}>
        <div className="font-semibold">
          {e.kind === 'complete' && `${e.label} done`}
          {e.kind === 'undo' && `${e.label} undone`}
          {e.kind === 'broken' && `${e.label} broken`}
          {e.kind === 'unbroken' && `${e.label} restored`}
          {e.day === 'yesterday' && <span className="font-normal opacity-70"> (yesterday)</span>}
        </div>
        <div className="mt-0.5 flex gap-3 text-xs opacity-90">
          {e.xp !== 0 && <span>{signed(e.xp)} {e.stat} XP</span>}
          {e.coins !== 0 && <span>{signed(e.coins)} Coins</span>}
          {e.hp !== 0 && <span>{signed(e.hp)} HP</span>}
        </div>
        {e.levelUp && <div className="mt-1 font-bold text-yellow-300">Level up! You are Level {e.levelUp}</div>}
        {!e.levelUp && e.statLevelUp && <div className="mt-1 font-bold text-yellow-300">{e.stat} reached Lv {e.statLevelUp}</div>}
      </div>
    </div>
  );
}
