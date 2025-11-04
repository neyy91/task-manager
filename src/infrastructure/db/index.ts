import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { tasks } from "./schema";

const DATABASE_URL = process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/tasks";

const pool = new Pool({ connectionString: DATABASE_URL });
export const db = drizzle(pool, { schema: { tasks } });
