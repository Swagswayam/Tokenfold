import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:http";
import { handle, type Storage } from "./handler.js";
import { Readable } from "node:stream";
const env = process.env;
const html = readFileSync("public/index.html", "utf8");
const port = Number(env.PORT || 3000);
const hostedUrl = env.RAILWAY_PUBLIC_DOMAIN
  ? "https://" + env.RAILWAY_PUBLIC_DOMAIN
  : env.RENDER_EXTERNAL_URL;
const origin = new URL(
  env.PUBLIC_URL || hostedUrl || "http://localhost:" + port,
).origin;
if (
  env.RAILWAY_PROJECT_ID &&
  !env.RAILWAY_VOLUME_MOUNT_PATH &&
  env.DEEPSEEK_API_KEY
)
  throw Error("Attach persistent storage before enabling paid intake.");
const db = new DatabaseSync(env.DB_PATH || "tokenfold.sqlite");
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY, data TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS leads(id TEXT, email TEXT, company TEXT, role TEXT, band TEXT, intent TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS limits(k TEXT PRIMARY KEY,n INTEGER,expires INTEGER);`);
export function reserve(key: string, limit: number, period: number) {
  const slot = Math.floor(Date.now() / period);
  db.prepare("DELETE FROM limits WHERE expires<=?").run(Date.now());
  return db
    .prepare(
      "INSERT INTO limits VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 WHERE n<? RETURNING n",
    )
    .get(key + ":" + slot, (slot + 1) * period, limit);
}
const find = (id: string) =>
  db.prepare("SELECT data FROM reports WHERE id=?").get(id)?.data as
    string | undefined;

const storage: Storage = {
  reserve,
  find,
  ready: () => db.prepare("SELECT 1 FROM reports LIMIT 1").get(),
  save: (id, data, time) =>
    db.prepare("INSERT INTO reports VALUES (?,?,?)").run(id, data, time),
  contact: (l, time) =>
    db
      .prepare("INSERT INTO leads VALUES (?,?,?,?,?,?,?)")
      .run(l.id, l.email, l.company, l.role, l.band, l.intent, time),
};
export const server = createServer(async (req, res) => {
  try {
    const ip =
      env.TRUST_PROXY === "1"
        ? String(req.headers["x-forwarded-for"] || "")
            .split(",")
            .at(-1)
            ?.trim()
        : req.socket.remoteAddress;

    const init: RequestInit & { duplex: "half" } = {
      method: req.method,
      duplex: "half",
    };
    const headers = new Headers();
    for (const k of ["content-type", "origin"])
      if (req.headers[k]) headers.set(k, String(req.headers[k]));
    init.headers = headers;
    if (req.method === "POST")
      init.body = Readable.toWeb(req) as ReadableStream<Uint8Array>;
    const response = await handle(
      new Request(origin + (req.url || "/"), init),
      origin,
      ip,
      storage,
      html,
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(400);
    res.end();
  }
}).listen(port, () => console.log("Tokenfold listening on " + origin));
