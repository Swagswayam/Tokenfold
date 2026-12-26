import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { postgres } from "./postgres.js";
import { handle } from "./handler.js";
import { sample } from "./catalog.js";

test("Postgres migration supports shared quotas and private contacts", async (t) => {
  const pg = new PGlite();
  t.after(() => pg.close());
  await pg.exec(
    readFileSync("netlify/database/migrations/0001_tokenfold.sql", "utf8"),
  );
  const store = postgres(async (parts, ...values) => {
    const statement = parts.reduce((s, p, i) => s + "$" + i + p);
    return (await pg.query<Record<string, unknown>>(statement, values)).rows;
  });
  const origin = "https://example.netlify.app";
  const call = (path: string, body?: unknown) =>
    handle(
      new Request(
        origin + path,
        body
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json", origin },
              body: JSON.stringify(body),
            }
          : {},
      ),
      origin,
      "127.0.0.1",
      store,
      readFileSync("public/index.html", "utf8"),
    );
  assert.equal((await call("/healthz")).status, 200);
  const { id } = await (await call("/reports", [sample])).json();
  assert.ok(id);
  delete process.env.RESEND_API_KEY;
  const email = "test@example.org";
  assert.equal(
    (
      await call("/leads", {
        id,
        email,
        company: "",
        role: "",
        band: "",
        intent: "report",
      })
    ).status,
    200,
  );
  const data = await (await call("/data/" + id)).text();
  assert.equal(JSON.parse(data).summary.total, 2520);
  assert.ok(!data.includes(email));
  assert.equal((await pg.query("SELECT email FROM leads")).rows.length, 1);
  const results = await Promise.all(
    Array.from({ length: 8 }, () => store.reserve("cap", 3, 86400000)),
  );
  assert.equal(results.filter(Boolean).length, 3);
});
