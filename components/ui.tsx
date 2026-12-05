'use client';
import { Brain, Dumbbell, HeartPulse, Shield, type LucideIcon } from 'lucide-react';
import { useId } from 'react';
import type { Stat } from '@/lib/engine';

export const STAT_STYLE: Record<Stat, { icon: LucideIcon; hex: string }> = {
  Strength: { icon: Dumbbell, hex: '#f97316' },
  Vitality: { icon: HeartPulse, hex: '#10b981' },
  Mind: { icon: Brain, hex: '#8b5cf6' },
  Discipline: { icon: Shield, hex: '#0ea5e9' },
};

export function StatIcon({ stat, className = 'h-4 w-4' }: { stat: Stat; className?: string }) {
  const Icon = STAT_STYLE[stat].icon;
  return <Icon className={className} style={{ color: STAT_STYLE[stat].hex }} aria-hidden />;
}

export function Bar({ value, color, className = 'h-2' }: { value: number; color: string; className?: string }) {
  return (
    <div className={`w-full overflow-hidden rounded-full bg-emerald-900/10 ${className}`}>
      <div className="bar-fill h-full rounded-full" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }} />
    </div>
  );
}

export function Portrait({ size = 64, exhausted = false }: { size?: number; exhausted?: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={exhausted ? 'opacity-80 grayscale' : ''} role="img" aria-label="Character portrait">
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#86c06c" />
          <stop offset="1" stopColor="#0ea5e9" />
        </linearGradient>
        <clipPath id={`clip${id}`}>
          <circle cx="50" cy="50" r="48" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="48" fill={`url(#bg${id})`} />
      <g clipPath={`url(#clip${id})`}>
        <path d="M14 104 C14 76 30 66 50 66 C70 66 86 76 86 104 Z" fill={exhausted ? '#9ca3af' : '#f59e0b'} />
        <rect x="44" y="54" width="12" height="14" rx="4" fill="#f2c9a0" />
        <circle cx="50" cy="42" r="17" fill="#f8d7b5" />
        <ellipse cx="50" cy="28" rx="27" ry="6" fill="#eab308" />
        <path d="M37 28 C37 12 63 12 63 28Z" fill="#facc15" />
        {exhausted ? (
          <>
            <path d="M42 45 h5 M53 45 h5" stroke="#3f2a1d" strokeWidth="2" strokeLinecap="round" />
            <text x="68" y="24" fontSize="11" fontWeight="700" fill="#fff">z</text>
            <text x="75" y="16" fontSize="8" fontWeight="700" fill="#fff">z</text>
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

/** The gardener who stands in the garden; tapping them opens the Character sheet. */
export function Gardener({ exhausted }: { exhausted: boolean }) {
  return (
    <svg viewBox="0 0 50 80" width="46" height="74" aria-hidden>
      <ellipse cx="25" cy="77" rx="16" ry="3" fill="#000" opacity="0.15" />
      <rect x="15" y="52" width="7" height="24" rx="3" fill="#1e3a8a" />
      <rect x="28" y="52" width="7" height="24" rx="3" fill="#1e3a8a" />
      <path d="M11 56 C11 38 17 33 25 33 C33 33 39 38 39 56Z" fill={exhausted ? '#9ca3af' : '#f59e0b'} />
      <circle cx="25" cy="23" r="10" fill="#f8d7b5" />
      <ellipse cx="25" cy="15" rx="17" ry="4" fill="#eab308" />
      <path d="M16 15 C16 5 34 5 34 15Z" fill="#facc15" />
      {exhausted ? (
        <path d="M20 24 h3 M27 24 h3" stroke="#3f2a1d" strokeWidth="1.3" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="21" cy="24" r="1.2" fill="#3f2a1d" />
          <circle cx="29" cy="24" r="1.2" fill="#3f2a1d" />
        </>
      )}
      <path d={exhausted ? 'M21.5 29 Q25 27 28.5 29' : 'M21.5 28 Q25 31 28.5 28'} stroke="#3f2a1d" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
