// PROTOTYPE - throwaway. Small shared atoms only (icons, bar, portrait). Layout stays inside each variant.
'use client';
import { useId } from 'react';
import { Brain, Dumbbell, HeartPulse, Shield, type LucideIcon } from 'lucide-react';
import type { Difficulty, Stat } from './game';

export const STAT_STYLE: Record<Stat, { icon: LucideIcon; text: string; bg: string; soft: string; border: string; hex: string }> = {
  Strength: { icon: Dumbbell, text: 'text-orange-600', bg: 'bg-orange-500', soft: 'bg-orange-50', border: 'border-orange-200', hex: '#f97316' },
  Vitality: { icon: HeartPulse, text: 'text-emerald-600', bg: 'bg-emerald-500', soft: 'bg-emerald-50', border: 'border-emerald-200', hex: '#10b981' },
  Mind: { icon: Brain, text: 'text-violet-600', bg: 'bg-violet-500', soft: 'bg-violet-50', border: 'border-violet-200', hex: '#8b5cf6' },
  Discipline: { icon: Shield, text: 'text-sky-600', bg: 'bg-sky-500', soft: 'bg-sky-50', border: 'border-sky-200', hex: '#0ea5e9' },
};

export function StatIcon({ stat, className = 'h-4 w-4' }: { stat: Stat; className?: string }) {
  const Icon = STAT_STYLE[stat].icon;
  return <Icon className={className} />;
}

export function Bar({ pct, fill, track = 'bg-black/10', className = 'h-2' }: { pct: number; fill: string; track?: string; className?: string }) {
  return (
    <div className={`w-full overflow-hidden rounded-full ${track} ${className}`}>
      <div className={`bar-fill h-full rounded-full ${fill}`} style={{ width: `${Math.max(0, Math.min(1, pct)) * 100}%` }} />
    </div>
  );
}

export function DifficultyPips({ difficulty, className = '' }: { difficulty: Difficulty; className?: string }) {
  const n = difficulty === 'Easy' ? 1 : difficulty === 'Medium' ? 2 : 3;
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} title={difficulty}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`h-1.5 w-1.5 rounded-full ${i <= n ? 'bg-current' : 'bg-current opacity-20'}`} />
      ))}
    </span>
  );
}

export function Portrait({ size = 64, exhausted = false }: { size?: number; exhausted?: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={exhausted ? 'grayscale opacity-80' : ''} aria-label="Character portrait">
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#c026d3" />
        </linearGradient>
        <clipPath id={`clip${id}`}>
          <circle cx="50" cy="50" r="48" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="48" fill={`url(#bg${id})`} />
      <g clipPath={`url(#clip${id})`}>
        <path d="M14 104 C14 76 30 66 50 66 C70 66 86 76 86 104 Z" fill="#1e1b4b" />
        <path d="M40 66 L50 80 L60 66 Z" fill="#fbbf24" />
        <circle cx="50" cy="88" r="5" fill="#fbbf24" />
        <rect x="44" y="54" width="12" height="14" rx="4" fill="#f2c9a0" />
        <circle cx="50" cy="42" r="17" fill="#f8d7b5" />
        <path d="M32 42 C31 26 41 21 50 21 C61 21 69 27 68 42 C64 34 57 30 50 30 C43 30 36 34 32 42 Z" fill="#3f2a1d" />
        <path d="M33 37 H67" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
        {exhausted ? (
          <>
            <path d="M42 45 h5 M53 45 h5" stroke="#3f2a1d" strokeWidth="2" strokeLinecap="round" />
            <text x="66" y="28" fontSize="11" fontWeight="700" fill="#fff">z</text>
            <text x="73" y="20" fontSize="8" fontWeight="700" fill="#fff">z</text>
          </>
        ) : (
          <>
            <circle cx="44" cy="44" r="2" fill="#3f2a1d" />
            <circle cx="56" cy="44" r="2" fill="#3f2a1d" />
            <path d="M45 51 Q50 55 55 51" stroke="#3f2a1d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}

export const pct = (n: number | null) => (n === null ? '–' : `${Math.round(n * 100)}%`);
export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
