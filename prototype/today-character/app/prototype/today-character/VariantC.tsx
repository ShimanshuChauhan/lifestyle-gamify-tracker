// PROTOTYPE - throwaway. Round 2, Variant C: "Room + notebook".
// Progress first: a cozy room whose shelves fill as Stats level (books = Mind, weights = Strength,
// plants on the sill = Vitality, trophies = Discipline). The wall calendar is Consistency and this week.
// Logging happens in a paper notebook: a hand-drawn tick plus a stamp. Yesterday is the previous page.
'use client';
import { useState } from 'react';
import { type DayKey, type Game, type Stat } from './game';
import { CozySheet, EMOJI } from './cozy';
import { buzz, chime, hpMood } from './fx';
import { STAT_STYLE } from './ui';

export const name = 'Room + notebook';

function Room({ game, onCharacter }: { game: Game; onCharacter: () => void }) {
  const { d, event } = game;
  const lv = (s: Stat) => Math.min(d.statLevels[s].level, 6);
  const glow = (s: Stat) => (event && event.xp > 0 && event.stat === s ? 'anim-svgglow' : '');
  const hour = new Date().getHours();
  const night = hour >= 18 || hour < 6;
  const lampOn = night || d.hp < 40;
  return (
    <svg viewBox="0 0 390 250" className="block w-full">
      <defs>
        <linearGradient id="c-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e7cc" />
          <stop offset="1" stopColor="#ead2a8" />
        </linearGradient>
        <linearGradient id="c-win" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#1e1b4b' : '#7dd3fc'} />
          <stop offset="1" stopColor={night ? '#4338ca' : '#e0f2fe'} />
        </linearGradient>
        <radialGradient id="c-lamp">
          <stop offset="0" stopColor="#fde68a" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="390" height="250" fill="url(#c-wall)" />
      {/* floor */}
      <rect y="192" width="390" height="58" fill="#a8744a" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M0 ${204 + i * 16} H390`} stroke="#8f5f3b" strokeWidth="1" />
      ))}
      <ellipse cx="270" cy="226" rx="110" ry="16" fill="#b45309" opacity="0.35" />

      {/* window */}
      <rect x="22" y="28" width="104" height="104" rx="6" fill="#7c4a26" />
      <rect x="28" y="34" width="92" height="92" rx="3" fill="url(#c-win)" />
      {night ? (
        <>
          <circle cx="96" cy="58" r="10" fill="#fef3c7" />
          {[[44, 50], [60, 84], [100, 98], [76, 44]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.2" fill="#fff" className="anim-twinkle" style={{ animationDelay: `${i * 0.6}s` }} />
          ))}
        </>
      ) : (
        <circle cx="96" cy="60" r="12" fill="#fcd34d" />
      )}
      <path d="M74 34 V126 M28 80 H120" stroke="#7c4a26" strokeWidth="3" />
      <path d="M14 22 C30 60 26 110 34 140 L14 140Z" fill="#c2410c" />
      <path d="M134 22 C118 60 122 110 114 140 L134 140Z" fill="#c2410c" />
      <rect x="16" y="132" width="116" height="7" rx="2" fill="#8b5e3c" />
      {/* Vitality: plants on the sill */}
      <g className={glow('Vitality')} key={`v${glow('Vitality') && event?.id}`}>
        {Array.from({ length: lv('Vitality') }).map((_, i) => (
          <g key={i} transform={`translate(${30 + i * 17} 132)`}>
            <path d="M-5 0 h10 l2 -10 h-14z" fill="#c2410c" />
            <g className="anim-sway svg-origin-bottom" style={{ animationDelay: `${i * 0.5}s` }}>
              <ellipse cx="-3" cy="-14" rx="4" ry="2" fill="#16a34a" transform="rotate(-35 -3 -14)" />
              <ellipse cx="3" cy="-17" rx="4" ry="2" fill="#22c55e" transform="rotate(35 3 -17)" />
              <path d="M0 -10 V-20" stroke="#15803d" strokeWidth="1.5" />
            </g>
          </g>
        ))}
      </g>

      {/* shelves */}
      <rect x="262" y="72" width="112" height="6" rx="2" fill="#8b5e3c" />
      <rect x="262" y="124" width="112" height="6" rx="2" fill="#8b5e3c" />
      <g className={glow('Mind')} key={`m${glow('Mind') && event?.id}`}>
        {Array.from({ length: lv('Mind') }).map((_, i) => (
          <rect key={i} x={268 + i * 9} y={72 - (20 + (i % 3) * 4)} width="8" height={20 + (i % 3) * 4} rx="1" fill={['#7c3aed', '#a78bfa', '#6d28d9', '#c4b5fd', '#8b5cf6', '#5b21b6'][i]} />
        ))}
      </g>
      <g className={glow('Discipline')} key={`d${glow('Discipline') && event?.id}`}>
        {Array.from({ length: lv('Discipline') }).map((_, i) => (
          <g key={i} transform={`translate(${362 - i * 14} 72)`}>
            <path d="M-5 0 h10 v-3 h-3 v-5 c5 -1 6 -6 6 -11 h-14 c0 5 1 10 6 11 v5 h-3z" fill="#0ea5e9" />
          </g>
        ))}
      </g>
      <g className={glow('Strength')} key={`s${glow('Strength') && event?.id}`}>
        {Array.from({ length: lv('Strength') }).map((_, i) => (
          <g key={i} transform={`translate(${272 + i * 17} 124)`}>
            <rect x="-6" y="-10" width="4" height="10" rx="1" fill="#57534e" />
            <rect x="6" y="-10" width="4" height="10" rx="1" fill="#57534e" />
            <rect x="-3" y="-6" width="10" height="2.5" fill="#a8a29e" />
          </g>
        ))}
      </g>

      {/* lamp */}
      {lampOn && <circle cx="214" cy="120" r="70" fill="url(#c-lamp)" />}
      <path d="M214 190 V128" stroke="#57534e" strokeWidth="3" />
      <ellipse cx="214" cy="192" rx="12" ry="3" fill="#57534e" />
      <path d="M200 128 L206 106 H222 L228 128Z" fill={lampOn ? '#fbbf24' : '#d6d3d1'} />

      {/* armchair + Character */}
      <g onClick={onCharacter} className="cursor-pointer">
        <rect x="248" y="150" width="96" height="52" rx="16" fill="#be5a38" />
        <rect x="240" y="166" width="22" height="40" rx="10" fill="#a34a2c" />
        <rect x="330" y="166" width="22" height="40" rx="10" fill="#a34a2c" />
        <rect x="258" y="180" width="76" height="22" rx="8" fill="#d0704c" />
        <path d="M280 186 C280 164 288 158 296 158 C304 158 312 164 312 186Z" fill={d.exhausted ? '#6b7280' : '#3730a3'} />
        <circle cx="296" cy="146" r="11" fill="#f8d7b5" />
        <path d="M285 145 C285 133 307 132 307 145 C302 139 291 139 285 145Z" fill="#3f2a1d" />
        <path d="M285.5 142 H306.5" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
        {d.exhausted ? <path d="M290 148 h4 M298 148 h4" stroke="#3f2a1d" strokeWidth="1.5" /> : <><circle cx="292" cy="148" r="1.3" fill="#3f2a1d" /><circle cx="300" cy="148" r="1.3" fill="#3f2a1d" /></>}
        <rect x="286" y="172" width="20" height="13" rx="2" fill="#fef3c7" transform="rotate(-8 296 178)" />
        <path d="M244 210 V218 M348 210 V218" stroke="#5b3a22" strokeWidth="4" strokeLinecap="round" />
        <rect x="236" y="130" width="120" height="90" fill="transparent" />
      </g>
    </svg>
  );
}

function Box({ done, color, animate }: { done: boolean; color: string; animate: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0">
      <path d="M5 6.5 C11 5.5 21 6 27 5.5 C27.5 12 26.5 20 27 27 C20 26.5 11 27.5 5.5 26.5 C6 20 4.5 12 5 6.5Z" fill="none" stroke="#475569" strokeWidth="1.6" strokeLinejoin="round" />
      {done && <path d="M8 16 L14 23 L29 4" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className={animate ? 'anim-draw' : ''} />}
    </svg>
  );
}

export function VariantC({ game }: { game: Game }) {
  const { d, event } = game;
  const [sheet, setSheet] = useState(false);
  const [day, setDay] = useState<DayKey>('today');
  const [flipKey, setFlipKey] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const c = d.commitments[0];

  const turn = (to: DayKey) => {
    setDay(to);
    setFlipKey((k) => k + 1);
    buzz(6);
  };
  const tick = (id: string) => {
    const h = d.habits.find((x) => x.id === id)!;
    const wasDone = h.done[day];
    game.toggleHabit(day, id);
    buzz(wasDone ? 8 : 15);
    if (!wasDone) chime(d.level.into + h.xpValue >= d.level.need ? 'big' : 'up');
  };

  return (
    <div className="relative min-h-dvh bg-[#3b2a20] pb-44">
      {/* Room = progress */}
      <div className="relative">
        <Room game={game} onCharacter={() => setSheet(true)} />
        <div className="absolute left-[37%] top-[9%] w-[26%] -rotate-2 rounded-sm bg-[#fffdf6] px-2 pb-2 pt-1.5 text-center shadow-[2px_3px_0_rgba(0,0,0,0.12)]">
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-rose-500 shadow" />
          {d.consistency === null ? (
            <div className="font-hand text-xl leading-tight text-stone-700">Day one!</div>
          ) : (
            <>
              <div className="font-cozy text-[28px] font-semibold leading-none text-stone-800">{Math.round(d.consistency * 100)}%</div>
              <div className="font-hand text-[13px] leading-tight text-stone-500">kept up this month</div>
            </>
          )}
          <div className="mt-1 grid grid-cols-7 gap-[2px]">
            {d.week.map((w) => (
              <span key={w.wd} className="flex flex-col items-center">
                <span className="text-[7px] font-bold text-stone-400">{w.label}</span>
                <span
                  className={`h-[11px] w-[11px] rounded-full ${w.isToday ? 'ring-1 ring-rose-400' : ''}`}
                  style={{ background: w.future || w.ratio === null ? '#e7e5e4' : w.ratio >= 0.8 ? '#f59e0b' : w.ratio > 0 ? '#fcd34d' : '#e7e5e4' }}
                />
              </span>
            ))}
          </div>
        </div>
        <div className="absolute right-3 top-3 flex gap-1.5">
          <button onClick={() => setSheet(true)} className="font-cozy rounded-full bg-white/80 px-3 py-1 text-sm text-stone-800 shadow-sm">
            Level {d.level.level}
          </button>
          <span className="rounded-full bg-white/80 px-3 py-1 text-sm text-stone-800 shadow-sm">🪙 {d.coins}</span>
        </div>
        <div className="absolute bottom-2 left-3 rounded-full bg-black/25 px-2.5 py-0.5 text-xs text-amber-50">
          {hpMood(d.hp, d.exhausted)}
          {d.exhausted && ' · Coins halved'}
        </div>
      </div>

      {/* Notebook */}
      <div className="relative mx-3 -mt-1">
        <div
          key={flipKey}
          className={`${flipKey ? 'anim-page' : ''} relative overflow-hidden rounded-b-2xl rounded-tr-2xl shadow-[0_10px_30px_rgba(0,0,0,0.4)]`}
          style={{
            background: 'repeating-linear-gradient(#fffdf6 0 51px, #dbe4f0 51px 52px)',
            backgroundPositionY: '30px',
          }}
        >
          <div className="absolute bottom-0 left-11 top-0 w-px bg-rose-300" />
          <div className="flex items-end justify-between pb-1 pl-14 pr-4 pt-3">
            <span className="font-hand text-[30px] leading-none text-stone-800">
              {d.days[day].toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}
            </span>
            <button
              onClick={() => turn(day === 'today' ? 'yesterday' : 'today')}
              className="font-hand -mr-1 rounded-l-lg bg-amber-200 px-2.5 py-0.5 text-lg text-amber-900 shadow-sm"
            >
              {day === 'today' ? '‹ yesterday' : 'today ›'}
            </button>
          </div>

          <ul>
            {d.habits.map((h) => {
              const done = h.done[day];
              const s = STAT_STYLE[h.stat];
              const fresh = event?.targetId === h.id && event.day === day && event.kind === 'complete';
              return (
                <li key={h.id} className="h-[52px]">
                  <button onClick={() => tick(h.id)} className="relative flex h-full w-full items-center gap-3 pl-2 pr-4 text-left">
                    <Box done={done} color={s.hex} animate={!!fresh} />
                    <span className="ml-3 min-w-0 flex-1">
                      <span
                        className="font-hand text-[27px] leading-none text-stone-800"
                        style={done ? { background: 'linear-gradient(transparent 55%, rgba(253,224,71,0.55) 55%)' } : undefined}
                      >
                        {h.name}
                      </span>
                      {h.weeklyTimes && <span className="font-hand ml-2 text-lg text-stone-400">{h.weekCount}/{h.weeklyTimes} this week</span>}
                      {h.hint && day === 'today' && !done && <span className="font-hand ml-2 text-base text-stone-400">(‹ yesterday’s page)</span>}
                    </span>
                    {done && (
                      <span
                        key={fresh ? event!.id : 'stamp'}
                        className={`${fresh ? 'anim-stamp' : '-rotate-[8deg]'} rounded-md border-2 px-1.5 text-xs font-black uppercase`}
                        style={{ color: s.hex, borderColor: s.hex }}
                      >
                        +{h.xpValue} {h.stat}
                      </span>
                    )}
                    {!done && <span className="text-xl opacity-60">{EMOJI[h.id]}</span>}
                  </button>
                </li>
              );
            })}
            <li className="h-[52px]">
              {confirm ? (
                <div className="font-hand flex h-full items-center gap-3 pl-14 pr-4 text-2xl">
                  <span className="flex-1 text-stone-700">broke it? <span className="text-base text-stone-400">(−15 HP)</span></span>
                  <button
                    className="text-rose-600 underline"
                    onClick={() => {
                      game.toggleBroken(day, c.id);
                      setConfirm(false);
                      chime('down');
                      buzz(40);
                    }}
                  >
                    yes
                  </button>
                  <button className="text-stone-500" onClick={() => setConfirm(false)}>
                    no
                  </button>
                </div>
              ) : (
                <button
                  disabled={!c.applies[day]}
                  onClick={() => (c.broken[day] ? game.toggleBroken(day, c.id) : setConfirm(true))}
                  className="flex h-full w-full items-center gap-2 pl-14 pr-4 text-left"
                >
                  <span className="relative">
                    <span className={`font-hand text-[27px] leading-none ${c.applies[day] ? 'text-stone-800' : 'text-stone-300'}`}>{c.name}</span>
                    {c.broken[day] && (
                      <svg viewBox="0 0 120 20" className="absolute inset-x-0 top-1/2 h-5 w-full -translate-y-1/2" preserveAspectRatio="none">
                        <path d="M2 12 C20 4 30 18 48 9 C64 2 76 17 94 8 C104 4 112 11 118 9" stroke="#e11d48" strokeWidth="3" fill="none" className="anim-draw" style={{ strokeDasharray: 160 }} />
                      </svg>
                    )}
                  </span>
                  <span className="font-hand ml-auto text-xl">
                    {!c.applies[day] ? <span className="text-stone-300">weekdays only</span> : c.broken[day] ? <span className="text-rose-600">−15 HP</span> : <span className="text-emerald-600">kept ✓</span>}
                  </span>
                </button>
              )}
            </li>
            <li className="h-[52px]" />
          </ul>
        </div>
      </div>

      {event?.levelUp && (
        <div key={event.id} className="anim-toast pointer-events-none fixed inset-x-0 top-1/3 z-40 flex justify-center">
          <span className="font-hand rounded-2xl bg-[#fffdf6] px-6 py-2 text-4xl text-stone-800 shadow-2xl">Level {event.levelUp}! ★</span>
        </div>
      )}
      {sheet && <CozySheet game={game} theme="room" onClose={() => setSheet(false)} />}
    </div>
  );
}
