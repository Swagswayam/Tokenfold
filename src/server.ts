import { createServer } from "node:http";
import { randomUUID, createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { z } from "zod";
import { intake, lines, prompt } from "./schema.js";
import { report } from "./engine.js";
const env = process.env;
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
const lead = z.strictObject({
  id: z.uuid(),
  email: z.email().max(254),
  company: z.string().max(90),
  role: z.string().max(60),
  band: z.enum(["", "Under $500", "$500–5k", "$5k–25k", "$25k+"]),
  intent: z.enum(["report", "call", "alerts"]),
});
const find = (id: string) =>
  db.prepare("SELECT data FROM reports WHERE id=?").get(id)?.data as
    string | undefined;
const html = readFileSync("public/index.html", "utf8");
const assets: Record<string, string> = {
  "/style.css": "public/style.css",
  "/app.js": "dist/app.js",
  "/catalog.js": "dist/catalog.js",
  "/engine.js": "dist/engine.js",
};
export const server = createServer(async (req, res) => {
  function send(
    status: number,
    data: Buffer | string,
    type = "application/json",
  ) {
    res.writeHead(status, {
      "Content-Type": type + "; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "no-store",
      "Content-Security-Policy":
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
    });
    res.end(data);
  }
  const json = (data: unknown, status = 200) =>
    send(status, JSON.stringify(data));
  const fail = (error: string, status = 400) => json({ error }, status);
  try {
    const path = new URL(req.url || "/", origin).pathname;
    if (req.method === "GET") {
      if (path === "/healthz") {
        db.prepare("SELECT 1 FROM reports LIMIT 1").get();
        return json({ ok: true });
      }
      if (Object.hasOwn(assets, path))
        return send(
          200,
          readFileSync(assets[path]),
          path.endsWith("css") ? "text/css" : "text/javascript",
        );
      if (path === "/")
        return send(200, html.replace("<!--meta-->", ""), "text/html");
      const match = path.match(/^\/(r|card|data)\/([a-f0-9-]{36})$/);
      const data = match && find(match[2]);
      if (!match || !data) return send(404, "Report unavailable", "text/plain");
      if (match[1] === "data") return send(200, data);
      const saved = JSON.parse(data).summary.annual;
      const amount = "$" + Math.round(saved).toLocaleString("en-US");
      if (match[1] === "card") {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#102e27"/><g font-family="DejaVu Sans" fill="white"><text x="75" y="110" font-size="44">Tokenfold   /   Meterline</text><text x="75" y="285" font-size="38">Potential yearly LLM savings</text><text x="65" y="420" font-weight="bold" font-size="${amount.length > 13 ? 74 : 110}" fill="#bcf56a">${amount}</text><text x="75" y="555" font-size="30">Compare your workload across six providers →</text></g></svg>`;
        return send(
          200,
          await sharp(Buffer.from(svg)).png().toBuffer(),
          "image/png",
        );
      }
      const title = amount + " potential annual savings | Tokenfold";
      return send(
        200,
        html.replace(
          "<!--meta-->",
          `<meta property="og:title" content="${title}"><meta property="og:type" content="website"><meta property="og:url" content="${origin + path}"><meta property="og:image" content="${origin}/card/${match[2]}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:image" content="${origin}/card/${match[2]}">`,
        ),
        "text/html",
      );
    }
    const limits: Record<string, number> = {
      "/reports": 60,
      "/intake": 6,
      "/leads": 5,
    };
    if (req.method !== "POST" || !Object.hasOwn(limits, path))
      return fail("Unknown endpoint", 404);
    if (
      req.headers["content-type"] !== "application/json" ||
      (req.headers.origin && req.headers.origin !== origin)
    )
      return fail("Check PUBLIC_URL and request type.", 403);
    const ip =
      env.TRUST_PROXY === "1"
        ? String(req.headers["x-forwarded-for"] || "")
            .split(",")
            .at(-1)
            ?.trim()
        : req.socket.remoteAddress;
    if (
      !reserve(
        path +
          createHash("sha256")
            .update(ip || "unknown")
            .digest("hex"),
        limits[path],
        3600000,
      )
    )
      return fail("Hourly limit reached. Try later.", 429);
    let raw = Buffer.alloc(0);
    for await (const chunk of req) {
      if (raw.length + chunk.length > 16384)
        return fail("Request too large", 413);
      raw = Buffer.concat([raw, chunk]);
    }
    const body = JSON.parse(raw.toString());
    if (path === "/reports") {
      const clean = lines.parse(body);
      const id = randomUUID();
      db.prepare("INSERT INTO reports VALUES (?,?,?)").run(
        id,
        JSON.stringify({ lines: clean, summary: report(clean) }),
        Date.now(),
      );
      return json({ id });
    }
    if (path === "/intake") {
      const { text } = z
        .strictObject({ text: z.string().trim().min(3).max(1800) })
        .parse(body);
      if (!env.DEEPSEEK_API_KEY)
        return fail("AI is off. Enter your workload below.", 503);
      if (!reserve("daily", 400, 86400000))
        return fail("Daily AI budget reached. Use the manual editor.", 429);
      try {
        const response = await fetch(
          "https://api.deepseek.com/chat/completions",
          {
            method: "POST",
            signal: AbortSignal.timeout(10000),
            headers: {
              Authorization: "Bearer " + env.DEEPSEEK_API_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "deepseek-flash",
              thinking: { type: "disabled" },
              response_format: { type: "json_object" },
              max_tokens: 1600,
              messages: [
                { role: "system", content: prompt },
                { role: "user", content: text },
              ],
            }),
          },
        );
        if (!response.ok) throw Error();
        return json(
          intake.parse(
            JSON.parse((await response.json()).choices[0].message.content),
          ),
        );
      } catch {
        return fail(
          "AI could not extract valid workloads. Edit the form below.",
          502,
        );
      }
    }
    const l = lead.parse(body);
    if (!find(l.id)) return fail("Unknown report", 404);
    db.prepare("INSERT INTO leads VALUES (?,?,?,?,?,?,?)").run(
      l.id,
      l.email,
      l.company,
      l.role,
      l.band,
      l.intent,
      Date.now(),
    );
    let sent = false;
    if (env.RESEND_API_KEY && env.MAIL_FROM) {
      try {
        sent = (
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: "Bearer " + env.RESEND_API_KEY,
              "Content-Type": "application/json",
            },
            signal: AbortSignal.timeout(8000),
            body: JSON.stringify({
              from: env.MAIL_FROM,
              to: [l.email],
              subject: "Your Tokenfold cost report",
              text:
                "Open your report: " +
                origin +
                "/r/" +
                l.id +
                "\nAnyone with this link can view the workload and estimates.",
            }),
          })
        ).ok;
      } catch {
        sent = false;
      }
    }
    return json({ sent });
  } catch (e) {
    if (e instanceof z.ZodError || e instanceof SyntaxError)
      return fail("Check the input fields and try again.");
    return fail("Service unavailable. Try again later.", 503);
  }
}).listen(port, () => console.log("Tokenfold listening on " + origin));
