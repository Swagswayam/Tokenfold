import test from "node:test";
import assert from "node:assert/strict";
import { sample, models, quality, tasks } from "./catalog.js";
import { quote, optimise, report } from "./engine.js";
import { intake } from "./schema.js";
test("published token math", () =>
  assert.equal(quote(sample, models[1]).list, 2520));
test("full batch excludes cache", () => {
  const q = quote({ ...sample, batch: 100 }, models[1]);
  assert.equal(q.cache, 0);
  assert.equal(q.net, 1260);
});
test("one request cannot hit a warm prefix", () =>
  assert.equal(quote({ ...sample, requests: 1 }, models[1]).cache, 0));
test("frontier constraint", () => {
  const r = optimise({ ...sample, quality: quality[2] });
  assert.equal(r.chosen.tier, 2);
  assert.equal(r.route, undefined);
});
test("replacement drops original cache and conserves spend", () => {
  const r = optimise({ ...sample, quality: quality[0] });
  assert.ok(r.base.cache > 0);
  assert.notEqual(r.base.m, r.chosen.m);
  assert.equal(r.levers.cache, r.chosen.cache);
  assert.notEqual(r.levers.cache, r.base.cache);
  assert.equal(r.levers.routing, 0);
  assert.ok(
    Math.abs(
      r.base.list -
        Object.values(r.levers).reduce((s, x) => s + x, 0) -
        r.chosen.net * 0.8,
    ) < 1e-8,
  );
});
test("mixed traffic conserves blended net", () => {
  const r = optimise({
    ...sample,
    model: "Mistral Small 4",
    batch: 0,
    prefix: 0,
  });
  assert.ok(r.route);
  assert.ok(Math.abs(r.net - (r.base.net * 0.7 + r.route.net * 0.3)) < 1e-8);
});
test("annual scales linearly", () =>
  assert.equal(report([sample, sample]).annual, report([sample]).saved * 24));
const valid = { ...sample, inferred: ["prefix"] };
test("accepts marked estimates", () => {
  intake.parse({ lines: [valid] });
});
test("rejects invented models and non-fields", () => {
  for (const bad of [
    { model: "fake" },
    { inferred: ["email"] },
    { company: "x" },
  ])
    assert.throws(() => intake.parse({ lines: [{ ...valid, ...bad }] }));
});
test("rejects empty or impossible workloads", () => {
  assert.throws(() => intake.parse({ lines: [] }));
  assert.throws(() => intake.parse({ lines: [{ ...valid, prefix: 101 }] }));
});
test("all rate cards and tasks have three choices and exact attribution", () => {
  for (const m of models)
    for (const task of tasks)
      for (const q of quality)
        for (const batch of [0, 55, 100]) {
          const r = optimise({
            ...sample,
            model: m.name,
            task,
            quality: q,
            batch,
          });
          assert.equal(r.options.length, 3);
          assert.ok(r.options.every((o) => o.tier >= r.floor));
          assert.ok(r.final > 0 && r.final <= r.base.list);
          assert.ok(Object.values(r.levers).every((v) => v >= 0));
          assert.ok(
            Math.abs(
              r.base.list -
                r.final -
                Object.values(r.levers).reduce((s, v) => s + v, 0),
            ) < 1e-7,
          );
        }
});
test("80% batch leaves exactly 20 live requests with two cache writes", () => {
  const q = quote(
    { ...sample, requests: 100, input: 4096, prefix: 100, batch: 80 },
    models[1],
  );
  const credit = (4096 * (18 * 1.9 - 2 * 0.5)) / 1e6;
  assert.ok(Math.abs(q.cache - credit) < 1e-12);
  assert.ok(Math.abs(q.batch - (40 * (4096 * 2 + 500 * 10)) / 1e6) < 1e-12);
});
test("prefix threshold and block rounding", () => {
  const credit = (input: number) =>
    quote({ ...sample, input, prefix: 100 }, models[1]).cache;
  assert.equal(credit(4095), 0);
  assert.ok(credit(4096) > 0);
  assert.equal(credit(4223), credit(4096));
  assert.ok(credit(4224) > credit(4096));
});
test("DeepSeek windows stay separate and unsupported batch earns no credit", () => {
  for (const m of models.filter((m) => m.provider === "DeepSeek")) {
    const r = optimise({ ...sample, model: m.name, batch: 100 });
    assert.equal(r.base.batch, 0);
    assert.ok(r.base.cache > 0);
    for (const o of r.options.filter((o) => o.m.provider === "DeepSeek"))
      assert.equal(o.m.name.endsWith("off-peak"), m.name.endsWith("off-peak"));
  }
});
