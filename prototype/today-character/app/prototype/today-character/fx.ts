// PROTOTYPE - throwaway. One-tap feedback: chime, haptic buzz, particles that fly into the scene.
let ctx: AudioContext | null = null;
let muted = false;
export const setMuted = (m: boolean) => (muted = m);
export const isMuted = () => muted;

export function chime(kind: 'up' | 'down' | 'big' = 'up') {
  if (muted) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx ??= new Ctx();
    const now = ctx.currentTime;
    const notes = kind === 'up' ? [784, 1175] : kind === 'big' ? [523, 659, 784, 1047] : [392, 294];
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      const t = now + i * 0.09;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(ctx!.destination);
      o.start(t);
      o.stop(t + 0.65);
    });
  } catch {}
}

export function buzz(ms = 12) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}

const center = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

function dot(x: number, y: number, size: number, color: string, glow = true) {
  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'fixed',
    left: `${x - size / 2}px`,
    top: `${y - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '50%',
    background: color,
    boxShadow: glow ? `0 0 ${size * 1.5}px ${color}` : 'none',
    pointerEvents: 'none',
    zIndex: '70',
  });
  document.body.append(el);
  return el;
}

/** Particles arc from one element into another (an ember into the fire, a drop onto a plant). */
export function fly(from: Element | null, to: Element | null, color: string, count = 6, size = 8) {
  if (!from || !to) return;
  const a = center(from);
  const b = center(to);
  for (let i = 0; i < count; i++) {
    const el = dot(a.x, a.y, size * (0.6 + Math.random() * 0.6), color);
    const mx = (a.x + b.x) / 2 + (Math.random() - 0.5) * 140;
    const my = Math.min(a.y, b.y) - 40 - Math.random() * 80;
    el.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${mx - a.x}px,${my - a.y}px) scale(1.2)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${b.x - a.x}px,${b.y - a.y}px) scale(0.3)`, opacity: 0.1 },
      ],
      { duration: 650 + i * 70, delay: i * 35, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' },
    ).onfinish = () => el.remove();
  }
}

/** A small radial burst on an element. */
export function burst(at: Element | null, color: string, count = 12) {
  if (!at) return;
  const c = center(at);
  for (let i = 0; i < count; i++) {
    const el = dot(c.x, c.y, 5 + Math.random() * 4, color);
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const dist = 30 + Math.random() * 30;
    el.animate(
      [
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px)`, opacity: 0 },
      ],
      { duration: 600, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' },
    ).onfinish = () => el.remove();
  }
}

/** Raindrops falling onto an element. */
export function rain(onto: Element | null, color = '#60a5fa', count = 8) {
  if (!onto) return;
  const r = onto.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const x = r.left + r.width * (0.25 + Math.random() * 0.5);
    const el = dot(x, r.top - 10, 6, color, false);
    el.style.borderRadius = '50% 50% 50% 50% / 60% 60% 40% 40%';
    el.animate(
      [
        { transform: 'translateY(0)', opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: `translateY(${r.height * 0.7}px)`, opacity: 0 },
      ],
      { duration: 550 + Math.random() * 250, delay: i * 45, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = () => el.remove();
  }
}

export function hpMood(hp: number, exhausted: boolean) {
  if (exhausted) return 'Exhausted';
  if (hp >= 70) return 'Feeling great';
  if (hp >= 40) return 'Doing okay';
  return 'Running low';
}
