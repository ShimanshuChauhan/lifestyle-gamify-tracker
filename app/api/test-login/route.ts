import { NextResponse } from 'next/server';
import { isAllowedEmail, startSession } from '@/lib/auth';
import { signInOwner } from '@/lib/seed';

/**
 * Test bypass for the Playwright smoke test: signs in the allowed email without an email round
 * trip. Only exists when E2E_TEST_LOGIN=1, and never on Vercel.
 */
export async function POST(request: Request) {
  if (process.env.E2E_TEST_LOGIN !== '1' || process.env.VERCEL) return new NextResponse(null, { status: 404 });
  const { email, timezone } = (await request.json()) as { email: string; timezone?: string };
  if (!isAllowedEmail(email)) return new NextResponse(null, { status: 403 });
  const owner = await signInOwner(email, timezone ?? 'UTC');
  await startSession(owner.id);
  return NextResponse.json({ ok: true });
}
