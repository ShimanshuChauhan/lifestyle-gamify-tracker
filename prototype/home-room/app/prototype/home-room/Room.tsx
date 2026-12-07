// PROTOTYPE - throwaway. Three takes on the room home screen in one 16-bit art style: fake data, in-memory state.
'use client';
import { BarChart3, Coins, Heart, House, Settings2, ShoppingBag } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ISO } from './iso';
import { NES } from './nes';
import type { Pt, Style } from './styles';
import { type Act, type Action, DURATION, LAYOUT_ONE, LAYOUT_ROOMS, type Layout, type Mood, OBJ_OF, ROOM_W, type Scene, draw, roomOf, spotOf } from './art';

// The variants are art styles. Layouts (one room, three rooms, close-up) are a second switch that only style A supports.
const STYLES: Record<string, string> = { A: '16-bit top-down', B: '16-bit isometric', C: '8-bit side view' };
const VARIANTS: Record<string, string> = { A: 'One room', B: 'Three rooms', C: 'Close-up + item bar' };
type Variant = 'A' | 'B' | 'C';
type Day = 'today' | 'yesterday';
type Difficulty = 'Easy' | 'Medium' | 'Hard';
type Habit = { id: string; name: string; action: Action; difficulty: Difficulty; weekly?: number };
type Rect = [number, number, number, number];
type StyleKey = 'A' | 'B' | 'C';

const HABITS: Habit[] = [
  { id: 'sleep', name: 'Asleep by 11:30pm', action: 'sleep', difficulty: 'Medium' },
  { id: 'read', name: 'Read 20 min', action: 'read', difficulty: 'Medium' },
  { id: 'steps', name: '10k steps', action: 'walk', difficulty: 'Medium' },
  { id: 'guitar', name: 'Guitar', action: 'guitar', difficulty: 'Medium', weekly: 4 },
  { id: 'meditate', name: 'Meditate 10 min', action: 'meditate', difficulty: 'Easy' },
  { id: 'treadmill', name: 'Treadmill', action: 'treadmill', difficulty: 'Hard', weekly: 4 },
];
const GENERIC: Habit = { id: 'call', name: 'Call home', action: 'generic', difficulty: 'Easy' };
const COMMITMENTS = [
  { id: 'junk', name: 'No junk food' },
  { id: 'phone', name: 'No phone in bed' },
];
const XP: Record<Difficulty, number> = { Easy: 10, Medium: 20, Hard: 40 };
const HP = { completion: 3, broken: 15 };

type Preset = { label: string; xp: number; coins: number; hp: number; weekBefore: Record<string, number>; yesterday: string[] };
const PRESETS: Record<string, Preset> = {
  great: { label: 'Feeling great', xp: 340, coins: 46, hp: 88, weekBefore: { treadmill: 2, guitar: 1 }, yesterday: ['steps', 'read', 'sleep', 'treadmill'] },
  low: { label: 'Running low', xp: 120, coins: 12, hp: 30, weekBefore: { treadmill: 0, guitar: 0 }, yesterday: ['steps'] },
  exhausted: { label: 'Exhausted', xp: 80, coins: 4, hp: 0, weekBefore: { treadmill: 0, guitar: 0 }, yesterday: [] },
};

// Tap area and name label of each object, in one-room canvas pixels; a Layout's offsets move them.
const TARGET: Record<Action, { hit: Rect; label: [number, number] }> = {
  sleep: { hit: [6, 39, 32, 68], label: [23, 109] },
  read: { hit: [46, 54, 41, 46], label: [66, 102] },
  guitar: { hit: [8, 108, 20, 28], label: [18, 138] },
  walk: { hit: [101, 11, 23, 52], label: [111, 64] },
  treadmill: { hit: [86, 136, 34, 58], label: [103, 196] },
  meditate: { hit: [8, 164, 38, 24], label: [27, 190] },
  generic: { hit: [84, 9, 15, 17], label: [94, 28] },
};
const ROOM_NAMES = ['Bedroom', 'Study', 'Gym'];

// Variant C: the stage is a 2x close-up of the one room, and each Habit is a slot showing a crop of its object.
const STAGE_H = 110;
const SLOT = 38;
const SLOT_TOP = 127;
const CROP: Record<Action, [number, number]> = { sleep: [4, 38], read: [48, 54], guitar: [0, 102], walk: [94, 27], treadmill: [85, 134], meditate: [9, 158], generic: [74, 0] };
const FOCUS: Partial<Record<Act, [number, number]>> = { sleep: [22, 74], read: [66, 78], walk: [104, 44], treadmill: [103, 166], meditate: [27, 172] };
const slotRect = (i: number): Rect => [4 + (i % 3) * (SLOT + 3), SLOT_TOP + Math.floor(i / 3) * 50, SLOT, SLOT];

const moodOf = (hp: number): Mood => (hp <= 0 ? 'exhausted' : hp >= 70 ? 'great' : hp >= 40 ? 'ok' : 'low');
const MOOD_WORD: Record<Mood, string> = { great: 'Feeling great', ok: 'Doing okay', low: 'Running low', exhausted: 'Exhausted' };

let audio: AudioContext | null = null;
function blip(notes: number[]) {
  try {
    audio ??= new AudioContext();
    const ctx = audio;
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = freq;
      const t = ctx.currentTime + i * 0.08;
      g.gain.setValueAtTime(0.05, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.13);
    });
  } catch {}
}

export default function Room() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const styleKey = (STYLES[params.get('variant') ?? ''] ? params.get('variant') : 'A') as StyleKey;
  const variant = (styleKey === 'A' && VARIANTS[params.get('layout') ?? ''] ? params.get('layout') : 'A') as Variant;
  const presetKey = PRESETS[params.get('data') ?? ''] ? params.get('data')! : 'great';
  const withGeneric = params.get('generic') === '1';
  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => next.set(k, v));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };
  const step = (dir: 1 | -1) => {
    const keys = Object.keys(STYLES);
    set({ variant: keys[(keys.indexOf(styleKey) + dir + keys.length) % keys.length] });
  };
  const [showState, setShowState] = useState(false);
  const [state, setState] = useState<unknown>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="font-round mx-auto flex h-dvh max-w-md flex-col bg-[#2b2233] text-white">
      {/* Prototype chrome: not part of the design. */}
      {process.env.NODE_ENV !== 'production' && (
        <div className="flex items-center gap-1.5 bg-yellow-300 px-2 py-0.5 font-mono text-[10px] text-black">
          <button onClick={() => step(-1)} aria-label="Previous variant">
            ←
          </button>
          {Object.keys(STYLES).map((v) => (
            <button key={v} onClick={() => set({ variant: v })} className={`h-5 w-5 rounded-full font-bold ${v === styleKey ? 'bg-black text-yellow-300' : ''}`} aria-label={`Variant ${v}: ${STYLES[v]}`}>
              {v}
            </button>
          ))}
          <button onClick={() => step(1)} aria-label="Next variant">
            →
          </button>
          <b className="truncate">{STYLES[styleKey]}</b>
          {styleKey === 'A' && (
            <select className="max-w-16 bg-transparent underline" value={variant} onChange={(e) => set({ layout: e.target.value })} aria-label="Layout">
              {Object.entries(VARIANTS).map(([k, name]) => (
                <option key={k} value={k}>
                  {name}
                </option>
              ))}
            </select>
          )}
          <select className="ml-auto max-w-20 bg-transparent underline" value={presetKey} onChange={(e) => set({ data: e.target.value })} aria-label="Sample data">
            {Object.entries(PRESETS).map(([k, p]) => (
              <option key={k} value={k}>
                {p.label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-0.5">
            <input type="checkbox" checked={withGeneric} onChange={(e) => set({ generic: e.target.checked ? '1' : '0' })} />
            +1
          </label>
          <button className="underline" onClick={() => setShowState((v) => !v)}>
            state
          </button>
        </div>
      )}
      {showState && <pre className="fixed inset-x-2 top-8 z-50 max-h-[50vh] overflow-auto rounded bg-black/90 p-2 font-mono text-[10px] text-lime-300">{JSON.stringify(state, null, 2)}</pre>}
      <Game key={`${styleKey}-${variant}-${presetKey}-${withGeneric}`} styleKey={styleKey} variant={variant} preset={PRESETS[presetKey]} habits={withGeneric ? [...HABITS, GENERIC] : HABITS} onState={setState} />
    </div>
  );
}

function Game({ styleKey, variant, preset, habits, onState }: { styleKey: StyleKey; variant: Variant; preset: Preset; habits: Habit[]; onState: (s: unknown) => void }) {
  const L: Layout = variant === 'B' ? LAYOUT_ROOMS : LAYOUT_ONE;
  // Canvas size: A and B draw the layout itself; C draws a stage plus slots.
  const st: Style | null = styleKey === 'B' ? ISO : styleKey === 'C' ? NES : null;
  const CW = st ? st.w : variant === 'C' ? 128 : L.w;
  const CH = st ? st.h : variant === 'C' ? SLOT_TOP + Math.ceil(habits.length / 3) * 50 : L.h;
  const VW = st ? st.w : ROOM_W; // the width the viewport shows
  const paint = (ctx: CanvasRenderingContext2D, scene: Scene) => (st ? st.draw(ctx, scene) : draw(ctx, scene, L));
  const homeOf = (room: number): Pt => (st ? st.home : L.homes[room]);
  const route = (from: Pt, to: Pt): Pt[] => (st?.route ? st.route(from, to) : [to]);
  const [charW, charH] = st ? st.charBox : [16, 22];
  const poster = st ? st.poster : { box: [7, 10, 34, 27] as Rect, skew: undefined };
  const cal = st ? st.calendar : { hit: [67, 8, 16, 24] as Rect, label: [72, 28] as [number, number] };
  const box = ([x, y, w, h]: Rect) => ({ left: `${(x / CW) * 100}%`, top: `${(y / CH) * 100}%`, width: `${(w / CW) * 100}%`, height: `${(h / CH) * 100}%` });
  const at = ([x, y]: [number, number]) => ({ left: `${(x / CW) * 100}%`, top: `${(y / CH) * 100}%` });
  const placed = (h: Habit) => {
    if (st) return st.target[h.action];
    const [dx, dy] = L.off[OBJ_OF[h.action]];
    const t = TARGET[h.action];
    return { hit: [t.hit[0] + dx, t.hit[1] + dy, t.hit[2], t.hit[3]] as Rect, label: [t.label[0] + dx, t.label[1] + dy] as [number, number] };
  };

  const [day, setDay] = useState<Day>('today');
  const [room, setRoom] = useState(0);
  const [done, setDone] = useState<Record<Day, string[]>>({ today: [], yesterday: preset.yesterday });
  const [broken, setBroken] = useState<Record<Day, string[]>>({ today: [], yesterday: [] });
  const [xp, setXp] = useState(preset.xp);
  const [coins, setCoins] = useState(preset.coins);
  const [hp, setHp] = useState(preset.hp);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [floats, setFloats] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const floatId = useRef(0);

  const mood = moodOf(hp);
  const level = 1 + Math.floor(xp / 100);
  const yesterdayLeft = habits.filter((h) => !h.weekly && !done.yesterday.includes(h.id)).length;
  const weekCount = (h: Habit) => (preset.weekBefore[h.id] ?? 0) + (done.yesterday.includes(h.id) ? 1 : 0) + (done.today.includes(h.id) ? 1 : 0);
  const showCalendar = yesterdayLeft > 0 || day === 'yesterday';

  useEffect(() => {
    onState({ style: styleKey, layout: variant, day, room, done, broken, xp, level, coins, hp, mood, yesterdayLeft });
  }, [styleKey, variant, day, room, done, broken, xp, level, coins, hp, mood, yesterdayLeft, onState]);

  // Animation state lives outside React: the canvas redraws every frame.
  const canvas = useRef<HTMLCanvasElement>(null);
  const charHit = useRef<HTMLButtonElement>(null);
  const anim = useRef({ x: homeOf(0).x, y: homeOf(0).y, path: [] as Pt[], pending: null as Act | null, acting: null as Act | null, actStart: 0, camX: 32, camY: 110 });
  const live = useRef({ day, done, mood, showCalendar, room });
  live.current = { day, done, mood, showCalendar, room };

  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.max(0, Math.min(50, now - last)); // the first frame can report a time before the effect started
      last = now;
      const a = anim.current;
      const l = live.current;
      let moving = false;
      if (a.acting) {
        if (now - a.actStart > DURATION[a.acting]) {
          a.acting = null;
          a.path = route({ x: a.x, y: a.y }, homeOf(l.room));
        }
      } else if (a.path.length) {
        // Walk the waypoints in order; a warp waypoint is a jump (stairs).
        const next = a.path[0];
        const dx = next.x - a.x;
        const dy = next.y - a.y;
        const dist = Math.hypot(dx, dy);
        const stepPx = (dt / 1000) * (CW / 128) * 110;
        if (!next.warp && dist > stepPx && dist > 0) {
          a.x += (dx / dist) * stepPx;
          a.y += (dy / dist) * stepPx;
        } else {
          a.x = next.x;
          a.y = next.y;
          a.path.shift();
        }
        moving = a.path.length > 0;
      } else if (a.pending) {
        a.acting = a.pending;
        a.pending = null;
        a.actStart = now;
      }
      const doneNow: Scene['done'] = {};
      habits.forEach((h) => (doneNow[h.action] = l.done[l.day].includes(h.id)));
      const scene: Scene = {
        t: now,
        evening: l.day === 'yesterday',
        done: doneNow,
        showCalendar: l.showCalendar,
        showBoard: habits.some((h) => h.action === 'generic'),
        mood: l.mood,
        char: { x: a.x, y: a.y, moving, acting: a.acting, actT: a.acting ? now - a.actStart : 0 },
      };
      if (variant !== 'C') {
        paint(ctx, scene);
        if (charHit.current) {
          charHit.current.style.left = `${((a.x - charW / 2) / CW) * 100}%`;
          charHit.current.style.top = `${((a.y - charH) / CH) * 100}%`;
        }
      } else {
        // The camera follows the Character and cuts to each object's close-up.
        const focus = (a.acting && FOCUS[a.acting]) || [a.x, a.y - 12];
        const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));
        const k = Math.min(1, dt / 120);
        a.camX += (clamp(focus[0] - 32, L.w - 64) - a.camX) * k;
        a.camY += (clamp(focus[1] - STAGE_H / 4, L.h - STAGE_H / 2) - a.camY) * k;
        ctx.fillStyle = '#30242f';
        ctx.fillRect(0, 0, CW, CH);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, CW, STAGE_H);
        ctx.clip();
        ctx.scale(2, 2);
        ctx.translate(-Math.round(a.camX * 2) / 2, -Math.round(a.camY * 2) / 2);
        paint(ctx, scene);
        ctx.restore();
        habits.forEach((h, i) => {
          const [sx, sy] = slotRect(i);
          const [cx, cy] = CROP[h.action];
          ctx.fillStyle = doneNow[h.action] ? '#7cfc8a' : '#0f0a12';
          ctx.fillRect(sx, sy, SLOT, SLOT);
          ctx.save();
          ctx.beginPath();
          ctx.rect(sx + 1, sy + 1, SLOT - 2, SLOT - 2);
          ctx.clip();
          ctx.translate(sx + 1 - cx, sy + 1 - cy);
          paint(ctx, { ...scene, hideChar: true });
          ctx.restore();
        });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [habits, variant, styleKey, L, CW, CH]);

  const perform = (act: Act) => {
    const a = anim.current;
    a.acting = null;
    a.path = act === 'slump' ? [] : route({ x: a.x, y: a.y }, st ? st.spot[act] : spotOf(L, act));
    a.pending = act;
  };
  // Variant B: the Character comes with you when you change room.
  const goRoom = (next: number) => {
    const n = Math.max(0, Math.min(L.rooms - 1, next));
    if (n === room) return;
    setRoom(n);
    const a = anim.current;
    a.acting = null;
    a.pending = null;
    a.path = [];
    a.x = L.homes[n].x;
    a.y = L.homes[n].y;
  };
  const float = (x: number, y: number, text: string) => {
    const id = ++floatId.current;
    setFloats((f) => [...f, { id, x, y, text }]);
    setTimeout(() => setFloats((f) => f.filter((i) => i.id !== id)), 1100);
  };

  const tapHabit = (h: Habit, fx: number, fy: number) => {
    const gain = XP[h.difficulty];
    if (done[day].includes(h.id)) {
      // Second tap undoes: no confirmation, no animation.
      setDone((d) => ({ ...d, [day]: d[day].filter((i) => i !== h.id) }));
      setXp((v) => v - gain);
      setCoins((v) => v - gain / 2);
      setHp((v) => Math.max(0, v - HP.completion));
      return;
    }
    // The Completion is recorded on the tap; the animation never blocks it.
    setDone((d) => ({ ...d, [day]: [...d[day], h.id] }));
    setXp((v) => v + gain);
    setCoins((v) => v + gain / 2);
    setHp((v) => Math.min(100, v + HP.completion));
    float(fx, fy, `+${gain} XP`);
    blip(Math.floor((xp + gain) / 100) > Math.floor(xp / 100) ? [523, 659, 784, 1047] : [660, 880]);
    perform(h.action);
  };
  const tapCommitment = (id: string) => {
    if (broken[day].includes(id)) {
      setBroken((b) => ({ ...b, [day]: b[day].filter((i) => i !== id) }));
      setHp((v) => Math.min(100, v + HP.broken));
    } else setConfirm(id);
  };
  const breakIt = () => {
    if (!confirm) return;
    setBroken((b) => ({ ...b, [day]: [...b[day], confirm] }));
    setHp((v) => Math.max(0, v - HP.broken));
    setConfirm(null);
    blip([220, 165]);
    perform('slump');
  };

  const chip = (isDone: boolean) => `font-pixel pointer-events-none absolute -translate-x-1/2 border px-1 py-px text-[10px] leading-tight ${isDone ? 'border-lime-200/60 bg-[#2f7d3b] text-white' : 'border-[#fff4d6]/40 bg-[#2b2233]/90 text-[#fff4d6]'}`;
  const habitText = (h: Habit) => `${done[day].includes(h.id) ? '✓ ' : ''}${h.name}${h.weekly ? ` ${weekCount(h)}/${h.weekly}` : ''}`;
  const commitments = COMMITMENTS.map((cm) => {
    const isBroken = broken[day].includes(cm.id);
    return (
      <button key={cm.id} onClick={() => tapCommitment(cm.id)} aria-pressed={isBroken} className={`text-left text-[10px] leading-tight ${isBroken ? 'text-[#d1495b] line-through' : ''}`}>
        {isBroken ? '✗' : '•'} {cm.name}
      </button>
    );
  });
  const calendarLabel = day === 'today' ? `${yesterdayLeft} left` : '← today';
  const toggleDay = () => setDay(day === 'today' ? 'yesterday' : 'today');
  const floatEls = floats.map((f) => (
    <span key={f.id} className="font-pixel anim-float pointer-events-none absolute whitespace-nowrap text-sm text-lime-300 [text-shadow:1px_1px_0_#000]" style={at([f.x, f.y])}>
      {f.text}
    </span>
  ));

  const hearts = 5;
  const filled = (hp / 100) * hearts;
  const swipe = useRef(0);
  const tabsH = variant === 'B' ? 52 : 0;

  return (
    <>
      <header className="flex items-center gap-2 px-3 py-2">
        <button onClick={() => setSheet(true)} aria-label={`Level ${level}`} className="font-pixel grid h-10 w-10 shrink-0 place-items-center border-2 border-[#9a3412] bg-amber-400 text-lg text-[#2b2233]">
          {level}
        </button>
        <div className="min-w-0 flex-1">
          <div className="h-3 border-2 border-black/40 bg-black/30">
            <div className="bar-fill h-full bg-lime-400" style={{ width: `${xp % 100}%` }} />
          </div>
          <div className="mt-1 flex items-center gap-1">
            {Array.from({ length: hearts }).map((_, i) => (
              <span key={i} className="relative h-4 w-4">
                <Heart className="absolute h-4 w-4 fill-black/30 text-black/30" />
                <span className="absolute inset-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, filled - i)) * 100}%` }}>
                  <Heart className="h-4 w-4 fill-rose-500 text-rose-600" />
                </span>
              </span>
            ))}
            <span className="font-pixel ml-1 truncate text-xs text-white/80">
              {MOOD_WORD[mood]}
              {mood === 'exhausted' ? ' · Coins halved' : ''}
            </span>
          </div>
        </div>
        <span className="font-pixel flex items-center gap-1 bg-black/30 px-2 py-1 text-sm" aria-label={`${coins} Coins`}>
          <Coins className="h-4 w-4 text-yellow-300" aria-hidden /> {coins}
        </span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden" style={{ containerType: 'size', background: st ? st.bg : '#30242f' }}>
        {/* The viewport shows one room's width; in variant B the canvas slides behind it. */}
        <div
          className="relative select-none overflow-hidden"
          style={{ aspectRatio: `${VW} / ${CH}`, width: `min(100cqw, (100cqh - ${tabsH}px) * ${VW} / ${CH})` }}
          onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - swipe.current;
            if (variant === 'B' && Math.abs(dx) > 50) goRoom(room + (dx < 0 ? 1 : -1));
          }}
        >
          <div className="absolute inset-y-0 left-0 transition-transform duration-300" style={{ width: `${(CW / VW) * 100}%`, transform: `translateX(-${(room * VW * 100) / CW}%)` }}>
            <canvas ref={canvas} width={CW} height={CH} className="pixelated absolute inset-0 h-full w-full" />

            {variant !== 'C' && (
              <>
                {habits.map((h) => {
                  const isDone = done[day].includes(h.id);
                  const { hit, label } = placed(h);
                  return (
                    <div key={h.id}>
                      <button onClick={() => tapHabit(h, label[0], label[1] - 14)} aria-pressed={isDone} aria-label={`${h.name}${isDone ? ', done' : ''}`} className="absolute cursor-pointer active:bg-white/10" style={box(hit)} />
                      <span className={`${chip(isDone)} whitespace-nowrap`} style={at(label)}>
                        {habitText(h)}
                      </span>
                    </div>
                  );
                })}
                <div className="font-pixel absolute flex origin-top-left flex-col gap-0.5 overflow-hidden p-1 text-[#2b2233]" style={{ ...box(poster.box), transform: poster.skew }}>
                  <span className="text-center text-[9px] leading-none tracking-widest text-[#b23a48]">I KEEP</span>
                  {commitments}
                </div>
                {showCalendar && (
                  <>
                    <button onClick={toggleDay} aria-label={day === 'today' ? `${yesterdayLeft} left from yesterday` : 'Back to today'} className="absolute" style={box(cal.hit)} />
                    <span className="font-pixel pointer-events-none absolute -translate-x-1/2 whitespace-nowrap border border-black/30 bg-[#d1495b] px-1 py-px text-[9px] leading-tight text-white" style={at(cal.label)}>
                      {calendarLabel}
                    </span>
                  </>
                )}
                <button ref={charHit} onClick={() => setSheet(true)} aria-label="Open Character sheet" className="absolute" style={{ width: `${(charW / CW) * 100}%`, height: `${(charH / CH) * 100}%` }} />
              </>
            )}

            {variant === 'C' && (
              <>
                <button onClick={() => setSheet(true)} aria-label="Open Character sheet" className="absolute" style={box([0, 0, CW, STAGE_H])} />
                {showCalendar && (
                  <button onClick={toggleDay} className="font-pixel absolute left-1 top-1 border border-black/30 bg-[#d1495b] px-1.5 py-0.5 text-[10px] leading-tight text-white">
                    {day === 'today' ? `${yesterdayLeft} left from yesterday` : '← Back to today'}
                  </button>
                )}
                <div className="font-pixel absolute flex items-center gap-2 px-1.5 text-[#fff4d6]" style={box([0, STAGE_H, CW, SLOT_TOP - STAGE_H])}>
                  <span className="text-[9px] tracking-widest text-[#e8845c]">I KEEP</span>
                  {commitments}
                </div>
                {habits.map((h, i) => {
                  const isDone = done[day].includes(h.id);
                  const [sx, sy] = slotRect(i);
                  return (
                    <div key={h.id}>
                      <button onClick={() => tapHabit(h, sx + SLOT / 2, sy + 6)} aria-pressed={isDone} aria-label={`${h.name}${isDone ? ', done' : ''}`} className="absolute cursor-pointer active:bg-white/20" style={box([sx, sy, SLOT, SLOT])} />
                      <span className={`font-pixel pointer-events-none absolute -translate-x-1/2 text-center text-[10px] leading-none ${isDone ? 'text-lime-300' : 'text-[#fff4d6]'}`} style={{ ...at([sx + SLOT / 2, sy + SLOT + 1]), width: `${((SLOT + 2) / CW) * 100}%` }}>
                        {habitText(h)}
                      </span>
                    </div>
                  );
                })}
              </>
            )}
            {floatEls}
          </div>

          {day === 'yesterday' && <span className="font-pixel pointer-events-none absolute left-1/2 top-1 -translate-x-1/2 whitespace-nowrap bg-[#2b2233] px-2 py-0.5 text-xs text-[#fff4d6]">Yesterday</span>}
          {variant === 'B' && room > 0 && (
            <button onClick={() => goRoom(room - 1)} aria-label="Previous room" className="font-pixel absolute left-0 top-1/2 bg-[#2b2233]/80 px-1.5 py-3 text-lg text-[#fff4d6]">
              ‹
            </button>
          )}
          {variant === 'B' && room < L.rooms - 1 && (
            <button onClick={() => goRoom(room + 1)} aria-label="Next room" className="font-pixel absolute right-0 top-1/2 bg-[#2b2233]/80 px-1.5 py-3 text-lg text-[#fff4d6]">
              ›
            </button>
          )}
        </div>

        {variant === 'B' && (
          <div className="font-pixel flex w-full gap-1 px-1 pt-1.5" style={{ height: tabsH }}>
            {ROOM_NAMES.map((name, i) => {
              const left = habits.filter((h) => roomOf(L, OBJ_OF[h.action]) === i && !done[day].includes(h.id)).length;
              return (
                <button key={name} onClick={() => goRoom(i)} aria-pressed={room === i} className={`flex-1 border-2 text-sm leading-tight ${room === i ? 'border-[#fff4d6] bg-[#fff4d6] text-[#2b2233]' : 'border-[#fff4d6]/30 text-[#fff4d6]'}`}>
                  {name}
                  <span className={`block text-[10px] ${left ? '' : 'text-lime-500'}`}>{left ? `${left} left` : '✓ done'}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <nav className="border-t border-white/10">
        <ul className="flex justify-around">
          {[
            { label: 'Room', icon: House, active: true },
            { label: 'Progress', icon: BarChart3 },
            { label: 'Shop', icon: ShoppingBag },
            { label: 'Manage', icon: Settings2 },
          ].map(({ label, icon: Icon, active }) => (
            <li key={label} className={`flex flex-col items-center gap-0.5 px-4 py-2 text-[11px] font-semibold ${active ? 'text-white' : 'text-white/45'}`}>
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      </nav>

      {confirm && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-6" onClick={() => setConfirm(null)}>
          <div className="font-pixel w-full max-w-xs border-4 border-[#2b2233] bg-[#fff4d6] p-4 text-center text-[#2b2233]" onClick={(e) => e.stopPropagation()}>
            <p className="text-lg">Broke it?</p>
            <p className="mt-1 text-sm">
              {COMMITMENTS.find((c) => c.id === confirm)?.name} · −{HP.broken} HP
            </p>
            <div className="mt-3 flex gap-2">
              <button className="flex-1 border-2 border-[#2b2233] py-2" onClick={() => setConfirm(null)}>
                No, kept it
              </button>
              <button className="flex-1 border-2 border-[#2b2233] bg-[#d1495b] py-2 text-white" onClick={breakIt}>
                Yes, broke it
              </button>
            </div>
          </div>
        </div>
      )}

      {sheet && (
        <div className="fixed inset-0 z-40 flex items-end bg-black/50" onClick={() => setSheet(false)}>
          <div className="font-pixel anim-sheet mx-auto w-full max-w-md border-t-4 border-[#2b2233] bg-[#fff4d6] p-4 text-[#2b2233]" onClick={(e) => e.stopPropagation()}>
            <p className="text-xl">Level {level}</p>
            <p className="text-sm">
              {xp % 100}/100 XP to next Level · {MOOD_WORD[mood]} ({hp} HP)
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {['Strength', 'Vitality', 'Mind', 'Discipline'].map((s, i) => (
                <li key={s} className="border-2 border-[#2b2233] px-2 py-1">
                  {s} <span className="float-right">{[4, 6, 5, 3][i]}</span>
                </li>
              ))}
            </ul>
            <p className="font-round mt-3 text-xs text-black/50">Character sheet placeholder: the real one stays as it is.</p>
          </div>
        </div>
      )}
    </>
  );
}
