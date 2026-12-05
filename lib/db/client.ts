import 'server-only';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export type Db = PostgresJsDatabase<typeof schema>;

// One pool per server process, reused across hot reloads in development.
const cache = globalThis as unknown as { db?: Db };

export function getDb(): Db {
  if (!cache.db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    cache.db = drizzle({ client: postgres(url, { max: 5, prepare: false }), schema });
  }
  return cache.db;
}
