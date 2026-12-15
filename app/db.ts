import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");

const globalForDb = globalThis as typeof globalThis & { _dbPool?: Pool };

export const pool = globalForDb._dbPool ?? new Pool({ connectionString, ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: true } : false });

if (process.env.NODE_ENV !== "production") globalForDb._dbPool = pool;