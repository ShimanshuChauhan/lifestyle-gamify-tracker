// PROTOTYPE - throwaway. Round 2, Variant B: "Garden".
// No list at all: each Habit IS a plant. Its size comes from its Consistency, and tapping it waters it today
// (the flower opens). The sky's weather is HP. The Commitment is a hedge that gets a gap when broken.
// "Last night" is a watering-can mode that shows yesterday's garden.
'use client';
import { useRef, useState } from 'react';
import { type DayKey, type Game } from './game';
import { CozySheet, EMOJI } from './cozy';
import { burst, buzz, chime, hpMood, rain } from './fx';
import { STAT_STYLE } from './ui';

export const name = 'Garden';

type H = Game['d']['habits'][number];

function stageOf(h: H, day: DayKey) {
  const c = h.consistency;
  const base = c === null ? 0 : c < 0.3 ? 1 : c < 0.55 ? 2 : c < 0.75 ? 3 : 4;
  return h.done[day] ? Math.max(base, 1) + (base >= 3 ? 0 : 1) : base;
}

function Plant({ h, day }: { h: H; day: DayKey }) {
  const stage = Math.min(stageOf(h, day), 4);
  const done = h.done[day];
  const H = [0, 24, 42, 58, 68][stage];
  const petal = STAT_STYLE[h.stat].hex;
  const top = 104 - H;
  return (
    <svg viewBox="0 0 100 120" className="h-full w-full overflow-visible">
      <ellipse cx="50" cy="107" rx="34" ry="9" fill={done ? '#5b3a22' : '#9a6b45'} />
      {done && <ellipse cx="50" cy="106" rx="24" ry="5" fill="#3f2716" opacity="0.5" />}
      <g className="svg-origin-bottom" style={{ transform: done ? 'none' : 'rotate(-5deg)', transition: 'transform .5s', opacity: done ? 1 : 0.9 }}>
        {stage === 0 && (
          <>
            <ellipse cx="50" cy="101" rx="6" ry="4" fill="#a16207" />
            <path d="M50 98 q2 -5 5 -5" stroke="#65a30d" strokeWidth="2" fill="none" />
          </>
        )}
        {stage > 0 && <path d={`M50 106 Q46 ${104 - H / 2} 50 ${top}`} stroke="#4d7c0f" strokeWidth="3.2" fill="none" strokeLinecap="round" />}
        {Array.from({ length: Math.min(stage * 2, 6) }).map((_, i) => {
          const y = 104 - H * (0.28 + 0.2 * Math.floor(i / 2));
          const side = i % 2 ? 1 : -1;
          return <ellipse key={i} cx={50 + side * 9} cy={y} rx="9.5" ry="4.2" fill={i % 3 ? '#65a30d' : '#84cc16'} transform={`rotate(${side * -28} ${50 + side * 9} ${y})`} />;
        })}
        {stage === 3 && <circle cx="50" cy={top} r={done ? 8 : 6} fill={petal} opacity={done ? 1 : 0.6} />}
        {stage === 4 && (
          <g style={{ opacity: done ? 1 : 0.55 }}>
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2;
              const r = done ? 9 : 6;
              return <circle key={i} cx={50 + Math.cos(a) * r} cy={top + Math.sin(a) * r} r={done ? 7.5 : 5.5} fill={petal} />;
            })}
            <circle cx="50" cy={top} r={done ? 5.5 : 4} fill="#fde047" />
          </g>
        )}
      </g>
      {done && (
        <g className="anim-bounce-in">
          <path d="M80 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fde047" />
          <path d="M18 40 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" fill="#fef08a" />
        </g>
      )}
    </svg>
  );
}

function Sky({ hp, exhausted }: { hp: number; exhausted: boolean }) {
  const mood = exhausted ? 'storm' : hp >= 70 ? 'sun' : hp >= 40 ? 'partly' : 'grey';
  const sky = { sun: ['#7dd3fc', '#e0f2fe'], partly: ['#93c5fd', '#e2e8f0'], grey: ['#94a3b8', '#cbd5e1'], storm: ['#64748b', '#94a3b8'] }[mood];
  return (
    <svg viewBox="0 0 390 230" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="b-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width="390" height="230" fill="url(#b-sky)" style={{ transition: 'all .8s' }} />
      {(mood === 'sun' || mood === 'partly') && (
        <g>
          <circle cx="320" cy="70" r="46" fill="#fde68a" opacity="0.35" />
          <circle cx="320" cy="70" r="26" fill="#fcd34d" />
        </g>
      )}
      {mood !== 'sun' && (
        <g fill={mood === 'storm' ? '#cbd5e1' : '#fff'} opacity="0.95">
          <ellipse cx="270" cy="86" rx="46" ry="18" />
          <ellipse cx="300" cy="72" rx="30" ry="20" />
          <ellipse cx="90" cy="60" rx="38" ry="14" />
        </g>
      )}
      {mood === 'storm' &&
        [250, 270, 290, 310].map((x, i) => <path key={x} d={`M${x} 108 l-4 12`} stroke="#e2e8f0" strokeWidth="2" className="anim-smoke" style={{ animationDelay: `${i * 0.3}s` }} />)}
      <path d="M0 200 C80 180 160 196 230 186 C300 176 350 190 390 184 L390 230 L0 230Z" fill="#86c06c" />
    </svg>
  );
}

export function VariantB({ game }: { game: Game }) {
  const { d, event } = game;
  const [day, setDay] = useState<DayKey>('today');
  const [sheet, setSheet] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const plantRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const c = d.commitments[0];
  const yesterdayLeft = d.habits.filter((h) => !h.done.yesterday).length;

  const water = (id: string) => {
    const h = d.habits.find((x) => x.id === id)!;
    const wasDone = h.done[day];
    game.toggleHabit(day, id);
    buzz(wasDone ? 8 : 15);
    if (!wasDone) {
      rain(plantRefs.current[id]);
      setTimeout(() => burst(plantRefs.current[id], STAT_STYLE[h.stat].hex, 10), 450);
      chime(d.level.into + h.xpValue >= d.level.need ? 'big' : 'up');
    }
  };

  return (
    <div className="relative min-h-dvh bg-[#86c06c] pb-44 text-emerald-950">
      {/* Sky + progress */}
      <header className="relative h-[230px]">
        <Sky hp={d.hp} exhausted={d.exhausted} />
        <div className="relative flex items-start justify-between px-5 pt-6">
          <div>
            {d.consistency === null ? (
              <>
                <div className="font-cozy text-4xl font-semibold leading-none text-emerald-950">Freshly planted</div>
                <div className="mt-1.5 text-sm text-emerald-950/70">Water a seed to start your garden</div>
              </>
            ) : (
              <>
                <div className="font-cozy text-6xl font-semibold leading-none tracking-tight">{Math.round(d.consistency * 100)}%</div>
                <div className="mt-1.5 text-sm text-emerald-950/70">of your garden in bloom this month</div>
              </>
            )}
            <div className="mt-2 text-xs font-semibold text-emerald-950/60">
              {hpMood(d.hp, d.exhausted)}
              {d.exhausted ? ' · Coins halved' : ''}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <button onClick={() => setSheet(true)} className="font-cozy rounded-full bg-white/70 px-3 py-1 text-sm shadow-sm backdrop-blur">
              Level {d.level.level}
            </button>
            <span className="rounded-full bg-white/70 px-3 py-1 text-sm shadow-sm backdrop-blur">🪙 {d.coins}</span>
          </div>
        </div>
      </header>

      {/* Mode strip */}
      <div className="flex items-center justify-between px-5 pt-1">
        <span className="font-cozy text-lg">{day === 'today' ? "Today's garden" : 'Last night’s garden'}</span>
        {day === 'today' ? (
          yesterdayLeft > 0 && (
            <button onClick={() => setDay('yesterday')} className="rounded-full bg-white/60 px-3 py-1 text-xs font-semibold shadow-sm">
              🪣 {yesterdayLeft} unwatered from yesterday
            </button>
          )
        ) : (
          <button onClick={() => setDay('today')} className="rounded-full bg-emerald-900 px-3 py-1 text-xs font-semibold text-white shadow-sm">
            Back to today
          </button>
        )}
      </div>

      {/* Plants */}
      <div className={`mx-3 mt-2 rounded-[2rem] bg-[#a3d17f] px-2 pb-3 pt-2 shadow-inner ${day === 'yesterday' ? 'saturate-50' : ''}`}>
        <div className="grid grid-cols-3 gap-y-1">
          {d.habits.map((h, i) => (
            <button
              key={h.id}
              ref={(el) => {
                plantRefs.current[h.id] = el;
              }}
              onClick={() => water(h.id)}
              className={`flex flex-col items-center rounded-2xl pb-1 pt-1 transition active:scale-95 ${i === 3 ? 'col-start-1 translate-x-1/2' : ''} ${i === 4 ? 'translate-x-1/2' : ''}`}
            >
              <div className="h-[104px] w-[96px]">
                <Plant h={h} day={day} />
              </div>
              <span
                className={`-mt-1 rounded-md px-2 py-0.5 text-[12px] font-bold shadow-sm ${h.done[day] ? 'bg-amber-100 text-amber-900' : 'bg-[#e9d5b5] text-[#5b3a22]'}`}
              >
                {EMOJI[h.id]} {h.name}
              </span>
              {h.weeklyTimes && (
                <span className="mt-1 flex gap-1">
                  {Array.from({ length: h.weeklyTimes }).map((_, k) => (
                    <span key={k} className={`h-1.5 w-1.5 rounded-full ${k < (h.weekCount ?? 0) ? 'bg-emerald-900' : 'bg-emerald-900/20'}`} />
                  ))}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Hedge = Commitment, and the gardener */}
      <div className="relative mx-3 mt-4 flex items-end gap-3">
        <div className="flex-1">
          <div className="relative flex h-14 items-end overflow-hidden rounded-t-[2rem]">
            {Array.from({ length: 9 }).map((_, i) => {
              const gap = c.broken[day] && (i === 4 || i === 5);
              return (
                <span
                  key={i}
                  className="-ml-2 h-12 flex-1 rounded-t-full first:ml-0"
                  style={{ background: gap ? '#a16207' : i % 2 ? '#3f7d3a' : '#4d8f45', height: gap ? 14 : 44 + ((i * 7) % 10), transition: 'all .5s' }}
                />
              );
            })}
          </div>
          {confirm ? (
            <div className="anim-bounce-in flex items-center gap-2 rounded-b-2xl bg-[#f6ead6] px-3 py-2.5 text-sm text-[#5b3a22]">
              <span className="flex-1">Broke “{c.name}”? The hedge gets a gap (−15 HP).</span>
              <button
                className="rounded-full bg-rose-500 px-3 py-1 font-semibold text-white"
                onClick={() => {
                  game.toggleBroken(day, c.id);
                  setConfirm(false);
                  chime('down');
                  buzz(40);
                }}
              >
                Yes
              </button>
              <button className="px-2 py-1" onClick={() => setConfirm(false)}>
                No
              </button>
            </div>
          ) : (
            <button
              disabled={!c.applies[day]}
              onClick={() => (c.broken[day] ? game.toggleBroken(day, c.id) : setConfirm(true))}
              className="flex w-full items-center gap-2 rounded-b-2xl bg-[#e9d5b5] px-3 py-2.5 text-left text-sm text-[#5b3a22]"
            >
              <span>{EMOJI[c.id]}</span>
              <span className="flex-1 font-bold">{c.name}</span>
              <span className="text-xs">{!c.applies[day] ? 'Weekdays only · off today' : c.broken[day] ? 'Broken · tap to undo' : 'Hedge intact · tap if broken'}</span>
            </button>
          )}
        </div>
        <button onClick={() => setSheet(true)} className="mb-1 shrink-0" aria-label="Character">
          <svg viewBox="0 0 50 80" width="46" height="74">
            <ellipse cx="25" cy="77" rx="16" ry="3" fill="#000" opacity="0.15" />
            <rect x="15" y="52" width="7" height="24" rx="3" fill="#1e3a8a" />
            <rect x="28" y="52" width="7" height="24" rx="3" fill="#1e3a8a" />
            <path d="M11 56 C11 38 17 33 25 33 C33 33 39 38 39 56Z" fill={d.exhausted ? '#9ca3af' : '#f59e0b'} />
            <circle cx="25" cy="23" r="10" fill="#f8d7b5" />
            <ellipse cx="25" cy="15" rx="17" ry="4" fill="#eab308" />
            <path d="M16 15 C16 5 34 5 34 15Z" fill="#facc15" />
            <circle cx="21" cy="24" r="1.2" fill="#3f2a1d" />
            <circle cx="29" cy="24" r="1.2" fill="#3f2a1d" />
            <path d="M21.5 28 Q25 31 28.5 28" stroke="#3f2a1d" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {event?.levelUp && (
        <div key={event.id} className="anim-toast pointer-events-none fixed inset-x-0 top-1/3 z-40 flex justify-center">
          <span className="font-cozy rounded-3xl bg-white px-6 py-3 text-2xl font-semibold text-emerald-900 shadow-2xl">Level {event.levelUp}! 🌸</span>
        </div>
      )}
      {sheet && <CozySheet game={game} theme="garden" onClose={() => setSheet(false)} />}
    </div>
  );
}
