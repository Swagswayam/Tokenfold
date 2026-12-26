import assert from "node:assert/strict";
import { sample } from "../dist/catalog.js";
import { report } from "../dist/engine.js";

const target = new URL(process.argv[2] || "http://localhost:3000");
const { origin } = target;
assert(
  target.protocol === "https:" ||
    ["localhost", "127.0.0.1"].includes(target.hostname),
);
async function request(path, options) {
  const response = await fetch(origin + path, {
    redirect: "error",
    signal: AbortSignal.timeout(60000),
    ...options,
  });
  assert.equal(response.status, 200, path + " returned " + response.status);
  return response;
}
assert.deepEqual(await (await request("/healthz")).json(), { ok: true });
assert.match(await (await request("/")).text(), /Tokenfold/);
for (const asset of ["/app.js", "/engine.js", "/catalog.js", "/style.css"])
  assert.match(
    (await request(asset)).headers.get("content-type"),
    asset.endsWith(".css")
      ? /^text\/css(?:;|$)/i
      : /^(?:text|application)\/javascript(?:;|$)/i,
  );

// Reuse an ID after restart to check persistence without creating another report.
const id =
  process.argv[3] ||
  (
    await (
      await request("/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify([sample]),
      })
    ).json()
  ).id;
assert.match(id, /^[a-f0-9-]{36}$/);
const data = await (await request("/data/" + id)).json();
assert.deepEqual(data.lines, [sample]);
assert.equal(data.summary.total, 2520);
assert.equal(data.summary.annual, report([sample]).annual);
const page = await (await request("/r/" + id)).text();
for (const tag of ["og:image", "twitter:image"])
  assert(page.includes(tag + '" content="' + origin + "/card/" + id + '"'));
const card = await request("/card/" + id);
assert.match(card.headers.get("content-type"), /^image\/png/);
const png = Buffer.from(await card.arrayBuffer());
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 630);
console.log("Passed", origin + "/r/" + id);
