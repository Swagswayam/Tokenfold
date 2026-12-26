import { getDatabase } from "@netlify/database";
import type { Storage } from "./handler.js";

type Query = (
  parts: TemplateStringsArray,
  ...args: (string | number)[]
) => PromiseLike<Record<string, unknown>[]>;
export function postgres(sql: Query = getDatabase().sql): Storage {
  return {
    ready: async () => {
      await sql`SELECT 1 FROM reports LIMIT 1`;
    },
    async find(id) {
      if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)) return;
      const rows = await sql`SELECT data FROM reports WHERE id=${id}`;
      return rows[0]?.data as string | undefined;
    },
    async save(id, data, time) {
      await sql`INSERT INTO reports(id,data,created) VALUES(${id},${data},${time})`;
    },
    async contact(l, time) {
      await sql`INSERT INTO leads(id,email,company,role,band,intent,created) VALUES(${l.id},${l.email},${l.company},${l.role},${l.band},${l.intent},${time})`;
    },
    async reserve(key, limit, period) {
      const now = Date.now(),
        slot = Math.floor(now / period);
      const rows =
        await sql`WITH expired AS (DELETE FROM limits WHERE expires <= ${now})
 INSERT INTO limits(k,n,expires) VALUES(${key + ":" + slot},1,${(slot + 1) * period})
 ON CONFLICT(k) DO UPDATE SET n=limits.n+1 WHERE limits.n<${limit} RETURNING n`;
      return rows.length === 1;
    },
  };
}
