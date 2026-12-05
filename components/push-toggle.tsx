'use client';
import { useEffect, useState } from 'react';
import { savePushSubscription } from '@/app/actions';

function urlBase64ToUint8Array(base64: string) {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Asks for notification permission and saves this device's push subscription. */
export function PushToggle({ vapidPublicKey }: { vapidPublicKey: string | undefined }) {
  const [status, setStatus] = useState<'unknown' | 'unsupported' | 'off' | 'on' | 'denied' | 'error'>('unknown');

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !vapidPublicKey) return setStatus('unsupported');
    if (Notification.permission === 'denied') return setStatus('denied');
    navigator.serviceWorker.ready.then((reg) => reg.pushManager.getSubscription()).then((sub) => setStatus(sub ? 'on' : 'off'));
  }, [vapidPublicKey]);

  async function enable() {
    try {
      if ((await Notification.requestPermission()) !== 'granted') return setStatus('denied');
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(vapidPublicKey!) }));
      const r = await savePushSubscription(sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } });
      setStatus(r.ok ? 'on' : 'error');
    } catch {
      setStatus('error');
    }
  }

  const message = {
    unknown: '',
    unsupported: 'This browser can’t receive reminders. On iPhone, install the app to your home screen first.',
    denied: 'Notifications are blocked for this app in your browser settings.',
    error: 'Couldn’t turn on notifications. Try again.',
    on: 'This device gets the reminder.',
    off: '',
  }[status];

  return (
    <div className="space-y-1">
      {(status === 'off' || status === 'error') && (
        <button type="button" onClick={enable} className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-amber-950">
          Send reminders to this device
        </button>
      )}
      {message && <p className="text-xs text-emerald-900/60">{message}</p>}
    </div>
  );
}
