// PROTOTYPE - throwaway. ROUND 1 (rejected 2026-12-05: generic, cluttered, not game enough). Variant B: "Hero card + tiles".
// Dark, game-like. A big character card dominates; Habits are big square tap tiles; Character opens as a slide-up sheet.
'use client';
import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Coins, Flame, Heart, ShieldAlert, ShieldCheck, Sparkles, X } from 'lucide-react';
import { CONFIG, STATS, type DayKey, type Game } from '../game';
import { Bar, DifficultyPips, Portrait, STAT_STYLE, StatIcon, pct, signed } from '../ui';

export const name = 'Hero card + tiles';

export function VariantB({ game }: { game: Game }) {
  const [day, setDay] = useState<DayKey>('today');
  const [sheet, setSheet] = useState(false);
  const { d, event } = game;

  return (
    <div className="min-h-dvh bg-slate-950 px-4 pb-40 pt-5 text-slate-100">
      {/* Hero card = mini Character screen */}
      <button
        onClick={() => setSheet(true)}
        className="relative w-full overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-700 to-fuchsia-700 p-4 text-left shadow-xl shadow-indigo-950"
      >
        <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-4">
          <div className="relative">
            <div className="rounded-full ring-4 ring-white/25">
              <Portrait size={76} exhausted={d.exhausted} />
            </div>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-yellow-400 px-2 text-xs font-black text-slate-900 shadow">LV {d.level.level}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/70">{d.exhausted ? 'Exhausted' : 'Adventurer'}</span>
              <span className="flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-sm font-bold text-yellow-300">
                <Coins className="h-4 w-4" /> {d.coins}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <Heart className="h-4 w-4 fill-rose-400 text-rose-400" />
              <Bar pct={d.hp / 100} fill="bg-gradient-to-r from-rose-500 to-rose-400" track="bg-black/30" className="h-3" />
              <span className="w-8 text-right text-xs font-bold tabular-nums">{d.hp}</span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-sky-300" />
              <Bar pct={d.level.pct} fill="bg-gradient-to-r from-sky-400 to-cyan-300" track="bg-black/30" className="h-2" />
              <span className="w-8 text-right text-[10px] text-white/70 tabular-nums">{Math.round(d.level.pct * 100)}%</span>
            </div>
          </div>
        </div>
        <div className="relative mt-3 grid grid-cols-4 gap-2">
          {STATS.map((stat) => (
            <div key={stat} className="flex items-center justify-center gap-1 rounded-xl bg-black/20 py-1.5 text-xs font-semibold">
              <StatIcon stat={stat} className="h-3.5 w-3.5 opacity-80" />
              {d.statLevels[stat].level}
            </div>
          ))}
        </div>
        {event?.levelUp && (
          <div key={event.id} className="anim-toast absolute inset-0 flex items-center justify-center bg-yellow-400/95 text-2xl font-black text-slate-900">
            LEVEL {event.levelUp}!
          </div>
        )}
      </button>

      {/* Day switch */}
      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={() => setDay('yesterday')}
          disabled={day === 'yesterday'}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 disabled:opacity-20"
          aria-label="Yesterday"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <div className="text-lg font-bold">{day === 'today' ? 'Today' : 'Yesterday'}</div>
          <div className="text-xs text-slate-400">{d.days[day].toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</div>
        </div>
        <button
          onClick={() => setDay('today')}
          disabled={day === 'today'}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 disabled:opacity-20"
          aria-label="Today"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Habit tiles */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {d.habits.map((h) => {
          const done = h.done[day];
          const s = STAT_STYLE[h.stat];
          const mine = event && event.targetId === h.id && event.day === day;
          return (
            <button
              key={h.id}
              onClick={() => game.toggleHabit(day, h.id)}
              className={`relative flex aspect-[1/0.9] flex-col justify-between overflow-hidden rounded-2xl p-3.5 text-left transition active:scale-95 ${
                done ? 'text-white shadow-lg' : 'bg-slate-900 ring-1 ring-white/10'
              }`}
              style={done ? { background: `linear-gradient(145deg, ${s.hex}, ${s.hex}bb)` } : undefined}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${done ? 'bg-white/25' : ''}`}
                  style={done ? undefined : { background: `${s.hex}22`, color: s.hex }}
                >
                  <StatIcon stat={h.stat} className="h-5 w-5" />
                </span>
                {done ? (
                  <span key="c" className="anim-pop flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-900">
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-500">+{h.xpValue}</span>
                )}
              </div>
              <div>
                <div className="font-semibold leading-tight">{h.name}</div>
                <div className={`mt-1 flex items-center gap-2 text-[11px] ${done ? 'text-white/80' : 'text-slate-400'}`}>
                  {h.weeklyTimes ? (
                    <span className="flex gap-1">
                      {Array.from({ length: h.weeklyTimes }).map((_, i) => (
                        <span key={i} className={`h-2 w-2 rounded-full ${i < (h.weekCount ?? 0) ? (done ? 'bg-white' : 'bg-orange-400') : done ? 'bg-white/30' : 'bg-white/15'}`} />
                      ))}
                    </span>
                  ) : (
                    <DifficultyPips difficulty={h.difficulty} />
                  )}
                  {h.streak > 0 && (
                    <span className="flex items-center gap-0.5">
                      <Flame className="h-3 w-3" />
                      {h.streak}
                    </span>
                  )}
                </div>
                {h.hint && <div className={`mt-0.5 text-[10px] ${done ? 'text-white/70' : 'text-slate-500'}`}>{h.hint}</div>}
              </div>
              {mine && (
                <span key={event.id} className={`anim-float pointer-events-none absolute right-3 top-12 text-lg font-black ${event.xp > 0 ? 'text-yellow-300' : 'text-slate-300'}`}>
                  {signed(event.xp)} XP
                </span>
              )}
            </button>
          );
        })}

        {/* Commitments: wide tiles */}
        {d.commitments.map((c) => {
          const applies = c.applies[day];
          const broken = c.broken[day];
          const mine = event && event.targetId === c.id && event.day === day;
          return (
            <div
              key={c.id}
              className={`relative col-span-2 flex items-center gap-3 overflow-hidden rounded-2xl p-3.5 ${
                !applies ? 'bg-slate-900/50 text-slate-500 ring-1 ring-white/5' : broken ? 'bg-rose-950 ring-1 ring-rose-500/40' : 'bg-sky-950 ring-1 ring-sky-400/30'
              }`}
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${broken ? 'bg-rose-500/20 text-rose-300' : 'bg-sky-400/15 text-sky-300'}`}>
                {broken ? <ShieldAlert className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{c.name}</div>
                <div className="text-[11px] text-slate-400">
                  {!applies ? `${c.scheduleLabel} only · rests today` : broken ? `Broken · −${CONFIG.hp.broken} HP` : 'Holding strong · kept unless you say so'}
                </div>
              </div>
              {applies && (
                <button
                  onClick={() => game.toggleBroken(day, c.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-bold ${broken ? 'bg-white/10 text-slate-200' : 'bg-rose-500 text-white active:bg-rose-600'}`}
                >
                  {broken ? 'Undo' : 'Broke it'}
                </button>
              )}
              {mine && event.hp !== 0 && (
                <span key={event.id} className="anim-float pointer-events-none absolute right-24 top-3 text-lg font-black text-rose-400">
                  {signed(event.hp)} HP
                </span>
              )}
            </div>
          );
        })}
      </div>

      {sheet && <CharacterSheet game={game} onClose={() => setSheet(false)} />}
    </div>
  );
}

function Ring({ value, color, size = 84, children }: { value: number; color: string; size?: number; children: React.ReactNode }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 84 84" width={size} height={size} className="-rotate-90">
        <circle cx="42" cy="42" r={r} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="7" />
        <circle cx="42" cy="42" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value)} style={{ transition: 'stroke-dashoffset .5s' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

function CharacterSheet({ game, onClose }: { game: Game; onClose: () => void }) {
  const { d } = game;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={onClose}>
      <div className="anim-sheet max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-slate-900 px-5 pb-36 pt-3 text-slate-100" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto h-1.5 w-10 rounded-full bg-white/20" />
        <button onClick={onClose} className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
        <div className="mt-4 flex flex-col items-center">
          <div className="rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 p-1">
            <Portrait size={120} exhausted={d.exhausted} />
          </div>
          <div className="mt-3 text-3xl font-black">Level {d.level.level}</div>
          <div className="text-sm text-slate-400">
            {d.level.into} / {d.level.need} XP to Level {d.level.level + 1}
          </div>
          <Bar pct={d.level.pct} fill="bg-gradient-to-r from-sky-400 to-cyan-300" track="bg-white/10" className="mt-3 h-3" />
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-white/5 p-3">
            <Heart className="mx-auto h-5 w-5 fill-rose-400 text-rose-400" />
            <div className="mt-1 text-xl font-bold">{d.hp}</div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">HP</div>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <Coins className="mx-auto h-5 w-5 text-yellow-300" />
            <div className="mt-1 text-xl font-bold">{d.coins}</div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">Coins</div>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <Sparkles className="mx-auto h-5 w-5 text-sky-300" />
            <div className="mt-1 text-xl font-bold">{pct(d.consistency)}</div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">Consistency</div>
          </div>
        </div>
        {d.exhausted && (
          <p className="mt-3 rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
            Exhausted. Coins are halved until HP reaches {CONFIG.hp.exhaustedRecoverAt}. XP and Level are safe.
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          {STATS.map((stat) => {
            const s = STAT_STYLE[stat];
            const lv = d.statLevels[stat];
            return (
              <div key={stat} className="flex flex-col items-center rounded-2xl bg-white/5 p-3">
                <Ring value={lv.pct} color={s.hex}>
                  <StatIcon stat={stat} className="h-5 w-5" />
                  <span className="text-sm font-black">Lv {lv.level}</span>
                </Ring>
                <div className="mt-2 text-sm font-semibold">{stat}</div>
                <div className="text-[11px] text-slate-400">
                  {lv.into}/{lv.need} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
