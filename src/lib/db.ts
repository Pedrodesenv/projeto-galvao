import "server-only";
import { Pool } from "pg";

// Uma única conexão reaproveitada (evita abrir uma nova a cada recarga em desenvolvimento).
const g = globalThis as unknown as { __pool?: Pool };

export const pool =
  g.__pool ??
  (g.__pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  }));
