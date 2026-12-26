import {
  models,
  tasks,
  quality,
  lookup,
  type Line,
  type Model,
} from "./catalog.js";
export function quote(l: Line, m: Model) {
  const unit = l.requests / 1e6;
  const list = unit * (l.input * m.input + l.output * m.output);
  const deferred = m.batch ? l.batch : 0;
  const batch = list * (deferred / 100) * 0.5;
  // Only synchronous requests benefit from caching. Budget one write per ten uses.
  const count = Math.floor((l.requests * (100 - deferred)) / 100);
  const writes = Math.ceil(count / 10);
  const prefix = Math.floor((l.input * l.prefix) / 100 / 128) * 128;
  const cache =
    prefix < 4096
      ? 0
      : Math.max(
          0,
          (prefix / 1e6) *
            ((count - writes) * (m.input - m.read) -
              writes * (m.write - m.input)),
        );
  return {
    m,
    list,
    cache,
    batch,
    net: list - cache - batch,
    tier: Number(m.rank[tasks.indexOf(l.task)]),
  };
}
export function optimise(l: Line) {
  const base = quote(l, lookup(l.model));
  const floor = quality.indexOf(l.quality);
  const choices = models
    .filter(
      (m) =>
        m.provider !== "DeepSeek" ||
        m.name.endsWith("off-peak") === l.model.endsWith("off-peak"),
    )
    .map((m) => quote(l, m))
    .sort((a, b) => a.net - b.net);
  const eligible = choices.filter((c) => c.tier >= floor);
  const switchTo = eligible.find(
    (c) => c.list <= base.list && c.net < base.net,
  );
  const easy = choices.find((c) => c.tier === 0 && c.list < base.list);
  const share =
    floor === 1 && base.tier >= floor && easy && easy.net < base.net ? 0.3 : 0;
  const routed =
    share && easy ? base.net * (1 - share) + easy.net * share : Infinity;
  const route = routed < (switchTo ?? base).net ? easy : undefined;
  const chosen = route ? base : (switchTo ?? base);
  const routing = route ? share * (base.list - route.list) : 0;
  const cache = route
    ? chosen.cache * (1 - share) + route.cache * share
    : chosen.cache;
  const batch = route
    ? chosen.batch * (1 - share) + route.batch * share
    : chosen.batch;
  const downgrade = base.list - chosen.list;
  const net = base.list - downgrade - routing - cache - batch;
  const commitment = net * 0.2;
  return {
    base,
    chosen,
    route,
    options: eligible.slice(0, 3),
    floor,
    net,
    final: net - commitment,
    levers: { downgrade, routing, cache, batch, commitment },
    routeOnly: easy && share ? share * (base.net - easy.net) : 0,
  };
}
export function report(lines: Line[]) {
  const rows = lines.map(optimise);
  const total = rows.reduce((s, r) => s + r.base.list, 0);
  const final = rows.reduce((s, r) => s + r.final, 0);
  return {
    rows,
    total,
    final,
    saved: total - final,
    annual: (total - final) * 12,
  };
}
