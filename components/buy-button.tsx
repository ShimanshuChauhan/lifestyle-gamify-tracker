'use client';
import { useState, useTransition } from 'react';
import { buyReward } from '@/app/actions';
import { chime } from './fx';

export function BuyButton({ rewardId, price, affordable }: { rewardId: string; price: number; affordable: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="text-right">
      <button
        disabled={!affordable || pending}
        onClick={() =>
          start(async () => {
            const r = await buyReward(rewardId);
            if (r.ok) chime('big');
            setError(r.ok ? null : r.error);
          })
        }
        className="rounded-full bg-amber-400 px-4 py-1.5 text-sm font-bold text-amber-950 shadow-sm disabled:bg-emerald-900/10 disabled:text-emerald-900/40"
      >
        {pending ? '…' : `Buy · ${price} 🪙`}
      </button>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
