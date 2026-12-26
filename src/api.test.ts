import { test, after } from "node:test";
import assert from "node:assert/strict";
import { sample } from "./catalog.js";
import { once } from "node:events";
Object.assign(process.env, {
  DB_PATH: ":memory:",
  PORT: "0",
  DEEPSEEK_API_KEY: "fixture",
  RESEND_API_KEY: "fixture",
  MAIL_FROM: "test@example.org",
});
const { server, reserve } = await import("./server.js");
if (!server.listening) await once(server, "listening");
after(() => {
  server.close();
});
const address = server.address();
if (!address || typeof address === "string") throw Error();
const base = "http://localhost:" + address.port;
const http = globalThis.fetch;
const post = (path: string, data: unknown) =>
  http(base + path, {
    method: "POST",
    body: JSON.stringify(data),
    headers: { "Content-Type": "application/json" },
  });
test("cap refuses reservation 401", () => {
  for (let i = 0; i < 400; i++) assert.ok(reserve("fixture", 400, 86400000));
  assert.ok(!reserve("fixture", 400, 86400000));
});
test("public snapshots exclude private data and email links resolve", async (t) => {
  const { id } = await (await post("/reports", [sample])).json();
  assert.ok(id);
  let payload = "";
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, init: RequestInit) => {
      payload = String(init.body);
      return Response.json({ id: "queued" });
    },
  );
  const lead = await post("/leads", {
    id,
    email: "private@example.org",
    company: "PrivateCo",
    role: "",
    band: "",
    intent: "report",
  });
  assert.equal((await lead.json()).sent, true);
  assert.ok(payload.includes("/r/" + id));
  for (const path of ["/data/", "/r/"]) {
    const page = await (await http(base + path + id)).text();
    assert.doesNotMatch(page, /private@example|PrivateCo/);
  }
  assert.equal(
    (await http(base + "/card/" + id)).headers
      .get("content-type")
      ?.split(";")[0],
    "image/png",
  );
});
test("structured intake accepts provider JSON and fails closed on malformed data", async (t) => {
  let content = JSON.stringify({
    lines: [{ ...sample, inferred: ["prefix"] }],
  });
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ choices: [{ message: { content } }] }),
  );
  const input = { text: "120k chats a month" };
  assert.equal((await post("/intake", input)).status, 200);
  content = "{}";
  assert.equal((await post("/intake", input)).status, 502);
  assert.equal((await post("/intake", { text: "x".repeat(1801) })).status, 400);
  for (let n = 0; n < 3; n++) await post("/intake", input);
  assert.equal((await post("/intake", input)).status, 429);
});
test("readiness checks storage without returning report data", async () => {
  const response = await http(base + "/healthz");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
});
test("rejects private fields, excessive lines and foreign origins", async () => {
  assert.equal(
    (await post("/reports", [{ ...sample, email: "private@example.org" }]))
      .status,
    400,
  );
  assert.equal((await post("/reports", Array(9).fill(sample))).status, 400);
  const response = await http(base + "/reports", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://other.example",
    },
    body: JSON.stringify([sample]),
  });
  assert.equal(response.status, 403);
});
