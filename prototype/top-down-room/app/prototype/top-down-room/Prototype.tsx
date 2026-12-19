'use client';
// PROTOTYPE - throwaway. One screen: HUD, the top-down room, the tab bar, the MENU panel, and a control bar
// (not part of the design) with the 24-hour time slider. Fake Habits, in-memory state, nothing is saved.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  COMMITMENTS,
  FADE_MIN,
  HABITS,
  YESTERDAY_DONE,
  fmt24,
  fmtClock,
  roomAt,
  timeOfDayAt,
  type FadeMode,
  type Mode,
  type ObjectAction,
  type Override,
  type PlannedHabit,
  type TimeOfDay,
} from './plan';
import { H, SPOT, W, draw, drawBackdrop } from './scene';

// ---------------- panel style (from the "SELECT A FILE" reference) ----------------

export const UI = {
  navy: '#14162e',
  navyDeep: '#0b0d22',
  cream: '#f3ead2',
  orange: '#f08a2c',
  muted: '#9a98b0',
  track: '#3a3a52',
  hp: '#7dcf6a',
};
/** Cream outer border, a dark gap, then the navy panel: the reference's double frame. */
const panel = (active = false): React.CSSProperties => ({
  background: UI.navy,
  boxShadow: `0 0 0 2px ${UI.navyDeep}, 0 0 0 4px ${active ? UI.orange : UI.cream}, 0 0 0 6px ${UI.navyDeep}`,
});

const Arrow = ({ size = 10, className = '' }: { size?: number; className?: string }) => (
  <svg width={size * 0.7} height={size} viewBox="0 0 7 10" shapeRendering="crispEdges" className={className} aria-hidden>
    <path d="M0 0h2v1h2v1h2v2h1v2h-1v2h-2v1h-2v1h-2z" fill={UI.orange} />
  </svg>
);

const TOD_LABEL: Record<TimeOfDay, string> = { morning: 'MORNING', day: 'DAY', night: 'NIGHT' };

// ---------------- layout: whole-number scale ----------------

const HUD_H = 68;
const TABS_H = 50;

function useFit() {
  const [fit, setFit] = useState({ scale: 1, wide: false });
  useLayoutEffect(() => {
    const go = () => {
      const dpr = window.devicePixelRatio || 1;
      const availH = window.innerHeight - HUD_H - TABS_H - 24;
      const raw = Math.min((window.innerWidth * dpr) / W, (availH * dpr) / H);
      const k = Math.max(1, Math.floor(raw));
      setFit({ scale: k / dpr, wide: window.innerWidth >= 900 });
    };
    go();
    window.addEventListener('resize', go);
    return () => window.removeEventListener('resize', go);
  }, []);
  return fit;
}

const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

type Sheet = null | 'menu' | 'notes' | 'commitments' | 'character';

export default function Prototype() {
  const { scale, wide } = useFit();
  const [minute, setMinute] = useState(nowMinutes);
  const [override, setOverride] = useState<Override>('auto');
  const [fade, setFade] = useState<FadeMode>('after');
  const [mode, setMode] = useState<Mode>('today');
  const [todayDone, setTodayDone] = useState<Set<string>>(() => new Set(['water']));
  const [yDone, setYDone] = useState<Set<string>>(() => new Set(YESTERDAY_DONE));
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(10);
  const [barOpen, setBarOpen] = useState(true);

  const done = mode === 'today' ? todayDone : yDone;
  const plan = roomAt(mode, minute, override, fade, done);
  const yesterdayLeft = HABITS.filter((h) => !yDone.has(h.id)).length;

  // ---------- the canvases ----------
  const room = useRef<HTMLCanvasElement>(null);
  const backdrop = useRef<HTMLCanvasElement>(null);
  const live = useRef({ plan, mode });
  live.current = { plan, mode };
  useEffect(() => {
    let raf = 0;
    const loop = (t: number) => {
      const c = room.current?.getContext('2d');
      if (c) draw(c, { plan: live.current.plan, t, yesterday: live.current.mode === 'yesterday', commitments: COMMITMENTS.length });
      const b = backdrop.current;
      const bc = b?.getContext('2d');
      if (b && bc) {
        const bw = Math.ceil(window.innerWidth / 4);
        const bh = Math.ceil(window.innerHeight / 4);
        if (b.width !== bw || b.height !== bh) {
          b.width = bw;
          b.height = bh;
        }
        drawBackdrop(bc, bw, bh, t);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ---------- playing the clock ----------
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let acc = 0;
    let raf = 0;
    const step = (t: number) => {
      acc += ((t - last) / 1000) * speed;
      last = t;
      if (acc >= 1) {
        const n = Math.floor(acc);
        acc -= n;
        setMinute((m) => (m + n) % 1440);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  const say = (text: string) => setToast({ id: Date.now(), text });

  const toggle = (h: PlannedHabit) => {
    const set = mode === 'today' ? setTodayDone : setYDone;
    set((s) => {
      const n = new Set(s);
      if (n.has(h.id)) n.delete(h.id);
      else n.add(h.id);
      return n;
    });
    say(h.done ? `Undid ${h.name}` : `${h.name} ✓  +10 XP${h.dueNow ? '' : ' (logged outside its time)'}`);
  };

  const px = (n: number) => n * scale;
  const colW = W * scale;
  const hit = ({ spot, label, onClick, due }: { spot: keyof typeof SPOT; label: string; onClick: () => void; due?: boolean }) => {
    const s = SPOT[spot];
    return (
      <button
        key={spot}
        onClick={onClick}
        aria-label={label}
        data-due-now={due === undefined ? undefined : String(due)}
        className="absolute rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
        style={{ left: px(s.x - 2), top: px(s.y - 2), width: px(s.w + 4), height: px(s.h + 4) }}
      />
    );
  };

  return (
    <div className="fixed inset-0 select-none overflow-hidden" style={{ background: UI.navyDeep }}>
      <canvas ref={backdrop} className="pixelated absolute inset-0 h-full w-full" aria-hidden />

      <div className="relative mx-auto flex h-full flex-col items-center justify-center gap-3 py-3" style={{ width: colW }}>
        <Hud onMenu={() => setSheet('menu')} onCharacter={() => setSheet('character')} override={plan.overrideActive ? plan.timeOfDay : null} />

        <div className="relative shrink-0" style={{ width: colW, height: H * scale }}>
          <canvas ref={room} width={W} height={H} className="pixelated block" style={{ width: colW, height: H * scale }} aria-label={`Room, ${TOD_LABEL[plan.timeOfDay].toLowerCase()} lighting`} role="img" />

          {/* Clock bubble over the nightstand: always the real clock. */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap leading-none"
            style={{ left: px(SPOT.nightstand.x + 9), top: px(SPOT.nightstand.y - 13), fontSize: px(6), padding: `${px(1.5)}px ${px(2.5)}px`, color: UI.navyDeep, background: UI.cream, boxShadow: `0 0 0 ${px(1)}px ${UI.navyDeep}` }}
          >
            {fmtClock(minute)}
            <span className="absolute left-1/2 -translate-x-1/2" style={{ bottom: -px(3), width: px(3), height: px(3), background: UI.cream, clipPath: 'polygon(0 0,100% 0,50% 100%)' }} />
          </div>

          {(Object.entries(plan.objects) as [ObjectAction, PlannedHabit][]).map(([a, h]) => (
            hit({ spot: a, label: `${h.name}${h.done ? ', done' : ''}${h.dueNow ? '' : ', not due now'}`, due: h.dueNow, onClick: () => toggle(h) })
          ))}
          {hit({ spot: 'board', label: `Notes board, ${plan.notes.length} Habits`, onClick: () => setSheet('notes') })}
          {hit({ spot: 'poster', label: 'Commitments poster', onClick: () => setSheet('commitments') })}
          {hit({ spot: 'calendar', label: mode === 'today' ? `Wall calendar: log yesterday (${yesterdayLeft} left)` : 'Wall calendar: back to today', onClick: () => setMode(mode === 'today' ? 'yesterday' : 'today') })}

          {mode === 'yesterday' && (
            <div className="absolute inset-x-2 bottom-2 flex items-center justify-between px-3 py-2 text-[12px]" style={panel(true)}>
              <span>
                <span style={{ color: UI.orange }}>YESTERDAY</span> · tap to catch up · {yesterdayLeft} left
              </span>
              <button onClick={() => setMode('today')} className="px-2 py-0.5" style={{ color: UI.navyDeep, background: UI.cream }}>
                BACK
              </button>
            </div>
          )}
          {toast && (
            <div key={toast.id} className="anim-toast pointer-events-none absolute inset-x-3 bottom-14 px-3 py-2 text-center text-[12px]" style={panel()} onAnimationEnd={() => setToast(null)}>
              {toast.text}
            </div>
          )}

          {sheet && (
            <div className="absolute inset-0 z-20 flex items-start justify-center bg-[#0b0d22cc] px-3 pt-6" onClick={() => setSheet(null)}>
              <div className="anim-panel w-full" onClick={(e) => e.stopPropagation()}>
                {sheet === 'menu' && (
                  <MenuPanel
                    override={override}
                    clockTod={timeOfDayAt(minute)}
                    minute={minute}
                    yesterdayLeft={yesterdayLeft}
                    onTime={(o) => {
                      setOverride(o);
                      setMode('today');
                      say(o === 'auto' ? 'Back to the clock' : `Showing ${TOD_LABEL[o]} until 4:00`);
                    }}
                    onCharacter={() => setSheet('character')}
                    onYesterday={() => {
                      setMode('yesterday');
                      setSheet(null);
                    }}
                    onClose={() => setSheet(null)}
                  />
                )}
                {sheet === 'notes' && <NotesPanel notes={plan.notes} onToggle={toggle} onClose={() => setSheet(null)} />}
                {sheet === 'commitments' && <ListPanel title="COMMITMENTS" rows={COMMITMENTS} onClose={() => setSheet(null)} />}
                {sheet === 'character' && <ListPanel title="CHARACTER" rows={['Lv 4 · Wanderer', 'HP 82 / 100', 'XP 340 / 500', 'STR 6 · INT 9 · SPI 7', '(placeholder sheet)']} onClose={() => setSheet(null)} />}
              </div>
            </div>
          )}
        </div>

        <TabBar onOther={(t) => say(`${t} is not in this prototype`)} />
      </div>

      <ControlBar
        open={barOpen}
        setOpen={setBarOpen}
        wide={wide}
        minute={minute}
        setMinute={setMinute}
        playing={playing}
        setPlaying={setPlaying}
        speed={speed}
        setSpeed={setSpeed}
        fade={fade}
        setFade={setFade}
        override={override}
        mode={mode}
        plan={plan}
        scale={scale}
      />
    </div>
  );
}

// ---------------- HUD ----------------

function Portrait({ px = 3 }: { px?: number }) {
  const rows = ['..hhhhhh..', '.hhhhhhhh.', 'hhhhhhhhhh', 'hhssssssh.', 'hsseSSess.', '.ssssssss.', '.sssmmsss.', '..ssssss..', '.bbbbbbbb.', 'bbbbbbbbbb'];
  const pal: Record<string, string> = { h: '#2b2f4a', s: '#f2c29b', S: '#d59a74', e: '#1a1a2a', m: '#b8645a', b: '#3f5bb5' };
  return (
    <svg width={10 * px} height={10 * px} viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden>
      {rows.flatMap((row, y) => [...row].map((ch, x) => (pal[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={pal[ch]} /> : null)))}
    </svg>
  );
}

function Bar({ label, now, max, fill }: { label: string; now: number; max: number; fill: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[10px] leading-none">
      <span className="w-4" style={{ color: UI.orange }}>
        {label}
      </span>
      <div className="h-[7px] flex-1" style={{ background: UI.track }}>
        <div className="bar-fill h-full" style={{ width: `${(now / max) * 100}%`, background: fill }} />
      </div>
      <span className="w-12 text-right tabular-nums" style={{ color: UI.cream }}>
        {now}/{max}
      </span>
    </div>
  );
}

function Hud({ onMenu, onCharacter, override }: { onMenu: () => void; onCharacter: () => void; override: TimeOfDay | null }) {
  return (
    <header className="flex w-full shrink-0 items-stretch gap-2 px-2 py-1.5" style={{ ...panel(), height: HUD_H - 12 }}>
      <button onClick={onCharacter} className="shrink-0 self-center p-0.5" style={{ background: '#22305e', boxShadow: `0 0 0 1px ${UI.cream}` }} aria-label="Character, Level 4">
        <Portrait px={3.6} />
      </button>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <div className="flex items-baseline justify-between text-[10px] leading-none">
          <span style={{ color: UI.orange }}>LV 4 · WANDERER</span>
          <span style={{ color: UI.muted }}>◎ 128</span>
        </div>
        <Bar label="HP" now={82} max={100} fill={UI.hp} />
        <Bar label="XP" now={340} max={500} fill={UI.orange} />
      </div>
      <button onClick={onMenu} className="flex shrink-0 flex-col items-center justify-center px-2 text-[12px] leading-none" style={{ color: UI.cream, boxShadow: `inset 0 0 0 1px ${UI.cream}` }}>
        MENU
        {override && (
          <span className="mt-1 text-[8px]" style={{ color: UI.orange }}>
            {TOD_LABEL[override]}
          </span>
        )}
      </button>
    </header>
  );
}

// ---------------- tab bar ----------------

function TabBar({ onOther }: { onOther: (tab: string) => void }) {
  const tabs = ['ROOM', 'PROGRESS', 'SHOP', 'MANAGE'];
  return (
    <nav className="flex w-full shrink-0 items-center justify-around px-1" style={{ ...panel(), height: TABS_H - 12 }}>
      {tabs.map((t, i) => (
        <button key={t} onClick={() => i && onOther(t)} aria-current={i === 0 ? 'page' : undefined} className="relative flex items-center gap-1 px-1.5 py-1 text-[11px]" style={{ color: i === 0 ? UI.orange : UI.cream }}>
          {i === 0 && <Arrow size={9} className="anim-cursor" />}
          {t}
        </button>
      ))}
    </nav>
  );
}

// ---------------- MENU ----------------

function MenuPanel({
  override,
  clockTod,
  minute,
  yesterdayLeft,
  onTime,
  onCharacter,
  onYesterday,
  onClose,
}: {
  override: Override;
  clockTod: TimeOfDay;
  minute: number;
  yesterdayLeft: number;
  onTime: (o: Override) => void;
  onCharacter: () => void;
  onYesterday: () => void;
  onClose: () => void;
}) {
  const items = ['auto', 'morning', 'day', 'night', 'character', 'yesterday'] as const;
  const [cursor, setCursor] = useState<number>(items.indexOf(override));
  const pick = (i: number) => {
    const it = items[i];
    if (it === 'character') onCharacter();
    else if (it === 'yesterday') onYesterday();
    else onTime(it);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') setCursor((c) => (c + 1) % items.length);
      else if (e.key === 'ArrowUp') setCursor((c) => (c + items.length - 1) % items.length);
      else if (e.key === 'Enter') pick(cursor);
      else if (e.key === 'Escape') onClose();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const Card = ({ idx, label, children }: { idx: number[]; label: string; children: React.ReactNode }) => {
    const on = idx.includes(cursor);
    return (
      <div className="relative">
        {on && <Arrow size={14} className="anim-cursor absolute -left-4 top-1/2 -translate-y-1/2" />}
        <div className="px-3 py-2.5" style={panel(on)}>
          <div className="text-[10px] leading-none" style={{ color: UI.orange }}>
            {label}
          </div>
          {children}
        </div>
      </div>
    );
  };
  return (
    <div className="flex flex-col gap-4 pl-3">
      <div className="flex items-center justify-between border-b-2 pb-1 text-[14px]" style={{ borderColor: '#5a5a78', color: UI.cream }}>
        MENU
        <button onClick={onClose} className="text-[11px]" style={{ color: UI.muted }}>
          CLOSE ✕
        </button>
      </div>
      <Card idx={[0, 1, 2, 3]} label="TIME">
        <ul className="mt-2 flex flex-col gap-1.5 text-[14px] leading-none">
          {(['auto', 'morning', 'day', 'night'] as const).map((o, i) => (
            <li key={o}>
              <button onMouseEnter={() => setCursor(i)} onClick={() => pick(i)} className="flex items-center gap-1.5" style={{ color: override === o ? UI.cream : UI.muted }} aria-pressed={override === o}>
                <span className="w-2.5">{override === o && <Arrow size={11} />}</span>
                {o === 'auto' ? 'AUTO' : TOD_LABEL[o]}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-2 text-[10px]" style={{ color: UI.muted }}>
          {override === 'auto' ? `Clock ${fmtClock(minute)} → ${TOD_LABEL[clockTod]}` : `Manual until 4:00 · clock says ${TOD_LABEL[clockTod]}`}
        </div>
      </Card>
      <Card idx={[4]} label="CHARACTER">
        <button onMouseEnter={() => setCursor(4)} onClick={() => pick(4)} className="mt-1.5 flex w-full items-center gap-2 text-left">
          <Portrait px={2.4} />
          <span className="text-[16px] leading-none" style={{ color: UI.cream }}>
            LV 4 WANDERER
          </span>
        </button>
      </Card>
      <Card idx={[5]} label="LOG YESTERDAY">
        <button onMouseEnter={() => setCursor(5)} onClick={() => pick(5)} className="mt-1.5 flex w-full items-center justify-between gap-2 text-left">
          <span className="text-[16px] leading-none" style={{ color: UI.cream }}>
            {yesterdayLeft} LEFT
          </span>
          <span className="h-[7px] w-24" style={{ background: UI.track }}>
            <span className="block h-full" style={{ width: `${((HABITS.length - yesterdayLeft) / HABITS.length) * 100}%`, background: UI.orange }} />
          </span>
        </button>
      </Card>
    </div>
  );
}

function NotesPanel({ notes, onToggle, onClose }: { notes: PlannedHabit[]; onToggle: (h: PlannedHabit) => void; onClose: () => void }) {
  return (
    <div className="px-3 py-3" style={panel()}>
      <div className="mb-2 flex justify-between text-[10px]" style={{ color: UI.orange }}>
        NOTES BOARD
        <button onClick={onClose} style={{ color: UI.muted }}>
          ✕
        </button>
      </div>
      <ul className="flex flex-col gap-1.5">
        {notes.map((n) => (
          <li key={n.id}>
            <button onClick={() => onToggle(n)} data-due-now={String(n.dueNow)} className="flex w-full items-center justify-between text-[13px]" style={{ color: n.dueNow ? UI.cream : UI.muted, opacity: n.dueNow ? 1 : 0.6 }}>
              <span>
                {n.done ? '✓ ' : '· '}
                {n.name}
              </span>
              <span className="text-[9px]" style={{ color: UI.orange }}>
                {n.time.toUpperCase()}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ListPanel({ title, rows, onClose }: { title: string; rows: string[]; onClose: () => void }) {
  return (
    <div className="px-3 py-3" style={panel()}>
      <div className="mb-2 flex justify-between text-[10px]" style={{ color: UI.orange }}>
        {title}
        <button onClick={onClose} style={{ color: UI.muted }}>
          ✕
        </button>
      </div>
      {rows.map((r) => (
        <div key={r} className="text-[13px] leading-6" style={{ color: UI.cream }}>
          {r}
        </div>
      ))}
    </div>
  );
}

// ---------------- the prototype's own control bar (not part of the design) ----------------

function ControlBar(p: {
  open: boolean;
  setOpen: (b: boolean) => void;
  wide: boolean;
  minute: number;
  setMinute: (m: number) => void;
  playing: boolean;
  setPlaying: (b: boolean) => void;
  speed: number;
  setSpeed: (n: number) => void;
  fade: FadeMode;
  setFade: (f: FadeMode) => void;
  override: Override;
  mode: Mode;
  plan: ReturnType<typeof roomAt>;
  scale: number;
}) {
  if (process.env.NODE_ENV === 'production') return null;
  const l = p.plan.light;
  const pos = p.wide ? 'left-3 top-3 w-72' : 'inset-x-2 top-2';
  if (!p.open)
    return (
      <button onClick={() => p.setOpen(true)} className="proto-bar fixed right-2 top-2 z-50 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black shadow-lg">
        ⏱ {fmt24(p.minute)}
      </button>
    );
  const marks = [0, 4, 11, 18, 24];
  return (
    <div className={`proto-bar fixed z-50 rounded-xl bg-white/95 p-3 text-[12px] text-neutral-900 shadow-2xl ${pos}`}>
      <div className="mb-1 flex items-center justify-between">
        <b>PROTOTYPE · clock</b>
        <button onClick={() => p.setOpen(false)} className="rounded px-1.5 text-neutral-500 hover:bg-neutral-100">
          hide
        </button>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-11 font-mono text-[15px] font-bold tabular-nums">{fmt24(p.minute)}</span>
        <input type="range" min={0} max={1439} value={p.minute} onChange={(e) => p.setMinute(Number(e.target.value))} className="flex-1 accent-orange-500" aria-label="Time of day" />
      </div>
      <div className="relative ml-[3.25rem] h-3 text-[9px] text-neutral-500">
        {marks.map((h) => (
          <span key={h} className="absolute -translate-x-1/2" style={{ left: `${(h / 24) * 100}%` }}>
            {h}
          </span>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button onClick={() => p.setPlaying(!p.playing)} className="rounded bg-neutral-900 px-2 py-1 text-white">
          {p.playing ? '❚❚ pause' : '▶ play'}
        </button>
        <select value={p.speed} onChange={(e) => p.setSpeed(Number(e.target.value))} className="rounded border px-1 py-0.5">
          {[2, 10, 30, 120].map((s) => (
            <option key={s} value={s}>
              {s} min/s
            </option>
          ))}
        </select>
        <button onClick={() => p.setMinute(nowMinutes())} className="rounded border px-2 py-0.5">
          now
        </button>
        {[3 * 60 + 50, 10 * 60 + 50, 17 * 60 + 50].map((m) => (
          <button key={m} onClick={() => p.setMinute(m)} className="rounded border px-1.5 py-0.5">
            {fmt24(m)}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span>{FADE_MIN}-min fade:</span>
        {(['after', 'centered'] as const).map((f) => (
          <label key={f} className="flex items-center gap-1">
            <input type="radio" checked={p.fade === f} onChange={() => p.setFade(f)} />
            {f === 'after' ? 'starts at boundary' : 'centred on it'}
          </label>
        ))}
      </div>
      <div className="mt-2 rounded bg-neutral-100 p-2 font-mono text-[10.5px] leading-[1.45]">
        <div>
          timeOfDay: <b>{p.plan.timeOfDay}</b> · mode: {p.mode} · override: {p.override}
          {p.plan.overrideActive ? ' (in force)' : ''}
        </div>
        <div>
          light: {l.from === l.to ? l.to : `${l.from} → ${l.to}`} · blend {(l.blend * 100).toFixed(0)}%
        </div>
        <div>scale: {p.scale.toFixed(2)} css px per art px</div>
        <div className="mt-1 grid grid-cols-2 gap-x-2">
          {[...Object.values(p.plan.objects), ...p.plan.notes].map((h) => (
            <span key={h!.id} className={h!.dueNow ? '' : 'text-neutral-400'}>
              {h!.done ? '✓' : h!.dueNow ? '●' : '○'} {h!.name.slice(0, 14)} <i>{h!.time[0]}</i>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
