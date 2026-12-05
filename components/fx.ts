// One-tap feedback: a soft chime, a haptic buzz (Android only), rain and a burst of petals.
let ctx: AudioContext | null = null;

export function chime(kind: 'up' | 'down' | 'big' = 'up') {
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

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function dot(x: number, y: number, size: number, color: string) {
  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'fixed',
    left: `${x - size / 2}px`,
    top: `${y - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '50%',
    background: color,
    pointerEvents: 'none',
    zIndex: '70',
  });
  document.body.append(el);
  return el;
}

/** A small radial burst of petals on an element. */
export function burst(at: Element | null, color: string, count = 10) {
  if (!at || reducedMotion()) return;
  const r = at.getBoundingClientRect();
  const c = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  for (let i = 0; i < count; i++) {
    const el = dot(c.x, c.y, 5 + Math.random() * 4, color);
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const dist = 30 + Math.random() * 30;
    el.animate(
      [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px)`, opacity: 0 }],
      { duration: 600, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' },
    ).onfinish = () => el.remove();
  }
}

/** Raindrops falling onto an element: the plant being watered. */
export function rain(onto: Element | null, color = '#60a5fa', count = 8) {
  if (!onto || reducedMotion()) return;
  const r = onto.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const el = dot(r.left + r.width * (0.25 + Math.random() * 0.5), r.top - 10, 6, color);
    el.animate(
      [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translateY(${r.height * 0.7}px)`, opacity: 0 }],
      { duration: 550 + Math.random() * 250, delay: i * 45, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = () => el.remove();
  }
}
