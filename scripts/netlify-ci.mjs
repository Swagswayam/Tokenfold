import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getDatabase } from "@netlify/database";
import { sample } from "../dist/catalog.js";
import api from "../netlify/functions/api.mjs";

// Only use the isolated CI service. Never run migrations against a hosted database.
assert.equal(
  process.env.NETLIFY_DB_URL,
  "postgres://postgres:fixture@127.0.0.1:5432/tokenfold_ci",
);
const db = getDatabase();
try {
  await db.pool.query(
    await readFile("netlify/database/migrations/0001_tokenfold.sql", "utf8"),
  );
  const origin = "https://tokenfold.example";
  process.env.PUBLIC_URL = origin;
  const call = (path, body) =>
    api(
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
      { ip: "127.0.0.1" },
    );
  assert.equal((await call("/healthz")).status, 200);
  const { id } = await (await call("/reports", [sample])).json();
  assert.ok(id);
  assert.equal((await (await call("/data/" + id)).json()).summary.total, 2520);
  assert.ok(
    (await (await call("/r/" + id)).text()).includes(origin + "/card/" + id),
  );
  assert.match(
    (await call("/card/" + id)).headers.get("content-type"),
    /^image\/png/,
  );
  console.log("Netlify function and PostgreSQL passed");
} finally {
  await db.pool.end();
}
