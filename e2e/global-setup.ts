import postgres from 'postgres';

/** Starts every smoke run from an empty database, so first sign-in seeds a fresh Character. */
export default async function globalSetup() {
  const sql = postgres(process.env.E2E_DATABASE_URL ?? 'postgres://postgres:dev@localhost:54329/tracker', { onnotice: () => {} });
  await sql`TRUNCATE owners, login_tokens CASCADE`;
  await sql.end();
}
