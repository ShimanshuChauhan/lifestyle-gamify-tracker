import 'server-only';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDb } from '@/lib/db/client';
import * as t from '@/lib/db/schema';
import { findOwnerById, type Owner } from '@/lib/repository';

const SESSION_COOKIE = 'session';
/** Browsers cap cookie lifetimes at 400 days; the session is refreshed on use so it never lapses. */
const SESSION_MAX_AGE = 400 * 24 * 60 * 60;
const LINK_TTL_MS = 15 * 60 * 1000;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error('AUTH_SECRET must be set to at least 32 characters');
  return s;
}

const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url');
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const normaliseEmail = (email: string) => email.trim().toLowerCase();

/** The one email address allowed to sign in. */
export function isAllowedEmail(email: string): boolean {
  const allowed = process.env.ALLOWED_EMAIL;
  return !!allowed && normaliseEmail(email) === normaliseEmail(allowed);
}

// --- Session ---

export async function startSession(ownerId: string) {
  const payload = Buffer.from(JSON.stringify({ sub: ownerId })).toString('base64url');
  (await cookies()).set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

async function sessionOwnerId(): Promise<string | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  const [payload, mac] = value.split('.');
  if (!payload || !mac) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { sub } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return typeof sub === 'string' ? sub : null;
  } catch {
    return null;
  }
}

/** The signed-in owner, or a redirect to sign-in. */
export async function requireOwner(): Promise<Owner> {
  const id = await sessionOwnerId();
  const owner = id ? await findOwnerById(id) : undefined;
  if (!owner || !isAllowedEmail(owner.email)) redirect('/login');
  return owner;
}

// --- Magic link ---

export type MagicLinkResult = { ok: true } | { ok: false; error: string };

/** Emails a one-use sign-in link. Any address but the allowed one is rejected before sending. */
export async function sendMagicLink(email: string, appUrl: string): Promise<MagicLinkResult> {
  if (!isAllowedEmail(email)) return { ok: false, error: 'This tracker only accepts its owner’s email address.' };
  const token = randomBytes(32).toString('base64url');
  await getDb()
    .insert(t.loginTokens)
    .values({ tokenHash: hashToken(token), email: normaliseEmail(email), expiresAt: new Date(Date.now() + LINK_TTL_MS) });
  const link = `${appUrl}/auth/verify?token=${encodeURIComponent(token)}`;
  return sendEmail(normaliseEmail(email), link);
}

async function sendEmail(to: string, link: string): Promise<MagicLinkResult> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[auth] Email not configured. Sign-in link for ${to}: ${link}`);
      return { ok: true };
    }
    return { ok: false, error: 'Email sending is not configured.' };
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to,
      subject: 'Your sign-in link',
      text: `Tap to sign in to your tracker:\n\n${link}\n\nThe link works once, for 15 minutes.`,
    }),
  });
  return res.ok ? { ok: true } : { ok: false, error: 'Couldn’t send the email. Try again in a minute.' };
}

/** Uses up a magic-link token, returning its email if it was valid, unused and unexpired. */
export async function consumeMagicLink(token: string): Promise<string | null> {
  const [row] = await getDb()
    .update(t.loginTokens)
    .set({ usedAt: new Date() })
    .where(and(eq(t.loginTokens.tokenHash, hashToken(token)), isNull(t.loginTokens.usedAt), gt(t.loginTokens.expiresAt, new Date())))
    .returning();
  return row && isAllowedEmail(row.email) ? row.email : null;
}
