import {
  tasks,
  quality,
  tiers,
  models,
  sample,
  lookup,
  type Line,
} from "./catalog.js";
import { report } from "./engine.js";
type Draft = Line & { inferred?: string[] };
const el = (id: string) => document.getElementById(id)!;
const app = el("app");
const usd = (v: number) =>
  v > 0 && v < 0.01
    ? "&lt;$0.01"
    : v.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: v >= 100 ? 0 : 2,
        minimumFractionDigits: v >= 100 ? 0 : 2,
      });
const options = (values: string[], selected = "") =>
  values
    .map((v) => `<option ${selected === v ? "selected" : ""}>${v}</option>`)
    .join("");
const providers = [...new Set(models.map((m) => m.provider))];
el("prices").onclick = () => {
  el("rates").innerHTML =
    "<b>Model · input / output / cache read / write</b>" +
    models
      .map(
        (m) =>
          `<p><a href="${m.url}" target="_blank" rel="noopener">${m.name} →</a> · $${m.input} / $${m.output} / ${m.read === m.input ? "—" : "$" + m.read + " / $" + m.write}</p>`,
      )
      .join("");
  (el("dialog") as HTMLDialogElement).showModal();
};
async function api(path: string, body?: unknown) {
  const r = await fetch(
    path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
let draft: Draft[] = [{ ...sample }];
try {
  const saved = JSON.parse(localStorage.getItem("fold1") || "null");
  if (saved?.length && saved.every((v: Draft) => lookup(v.model)))
    draft = saved;
} catch {
  /* storage unavailable */
}
function persist() {
  try {
    localStorage.setItem("fold1", JSON.stringify(draft));
  } catch {
    /* private mode */
  }
}
function card(l: Draft, i: number) {
  const provider = lookup(l.model).provider;
  const field = (
    key: keyof Line,
    label: string,
    values?: string[],
    max = 1e9,
    min = 1,
  ) =>
    `<label>${label}${l.inferred?.includes(key) ? "<small>Inferred</small>" : ""}${values ? `<select name="${key}">${options(values, String(l[key]))}</select>` : `<input name="${key}" type="number" value="${Number(l[key])}" min="${min}" max="${max}" required>`}</label>`;
  return `<fieldset aria-label="Workload ${i + 1}" data-i="${i}"><div class="row"><h2 class="workload-title"><i>${String(i + 1).padStart(2, "0")}</i> Workload ${i + 1}</h2>${draft.length > 1 ? `<button type="button" aria-label="Remove workload ${i + 1}" class="plain remove">Remove</button>` : ""}</div>
<div class="grid"><label>Provider<select name="provider">${options(providers, provider)}</select></label>${field(
    "model",
    "Current model",
    models.filter((m) => m.provider === provider).map((m) => m.name),
  )}</div>
<div class="grid three">${field("requests", "Requests / month")}${field("input", "Input tokens / request", undefined, 64000)}${field("output", "Output tokens / request", undefined, 16000)}</div>
<div class="grid">${field("task", "Task type", tasks)}${field("quality", "Quality requirement", quality)}</div>
<div class="grid">${field("prefix", "Repeated prefix (%)", undefined, 100, 0)}${field("batch", "Can wait 24 hours (%)", undefined, 100, 0)}</div></fieldset>`;
}
const art = `<svg class="art" viewBox="0 0 320 155" aria-hidden="true"><defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#52977e"/></pattern></defs><rect width="320" height="155" fill="url(#dots)"/>${["#22634d", "#43906b", "#baf474"].map((c, i) => `<g transform="translate(0 ${-i * 23})"><path d="M63 102 160 59 257 102 160 145Z" fill="${c}" stroke="#c4f695"/><path d="M63 102v6l97 43 97-43v-6l-97 43Z" fill="#144536" stroke="#c4f695"/></g>`).join("")}<path d="m119 96 33 14 23-10 23 10m-19 1 19-1-2-9" stroke="#143e2e" stroke-width="5" fill="none"/></svg>`;
function editor() {
  app.innerHTML = `<div class="intro"><b class="eyebrow">LLM COST OPTIMIZER</b><h1>Find the savings in your AI bill.</h1><p>Compare models, caching and batch pricing across six providers. No sign-up required.</p></div>
<div class="layout"><section><details class="panel ai"><summary>Describe your workload <small>AI autofill</small></summary>
<p>Send a description to DeepSeek. Leave out secrets. A successful import replaces the lines below for review.</p>
<textarea aria-label="Workload description" id="description" maxlength="1800" placeholder="We run 40k chats a month and tag 200k tickets nightly…"></textarea><button id="extract">Fill for review</button><p role="status" id="aiStatus"></p></details>
<form id="work"><div id="cards"></div><button type="button" class="secondary wide" id="add">+ Add workload</button></form></section>
<aside><div class="dark">${art}<h2>Your cost report</h2><p id="count"></p><ul><li>Monthly and yearly savings</li><li>Top 3 models for each task</li><li>Savings by pricing lever</li></ul><p class="privacy">Calculating creates a public link. Anyone with it can see your models, volumes and costs.</p><button class="wide lime" form="work" id="submit">Calculate savings →</button><div id="error" role="alert"></div></div><p class="hint">Start with the editable example. Your draft stays in this browser. </p></aside></div>`;
  const render = () => {
    el("cards").innerHTML = draft.map(card).join("");
    el("count").textContent =
      draft.length +
      " workload" +
      (draft.length > 1 ? "s" : "") +
      " · " +
      models.length +
      " rate cards";
    (el("add") as HTMLButtonElement).disabled = draft.length >= 8;
    document.querySelectorAll("fieldset").forEach((f, i) => {
      const remove = f.querySelector("button");
      if (remove)
        remove.onclick = () => {
          draft.splice(i, 1);
          persist();
          render();
        };
      f.oninput = (e) => {
        const t = e.target as HTMLInputElement;
        const key = t.name === "provider" ? "model" : t.name;
        const value =
          t.name === "provider"
            ? models.find((m) => m.provider === t.value)!.name
            : t.type === "number"
              ? Number(t.value)
              : t.value;
        draft[i] = {
          ...draft[i],
          [key]: value,
          inferred: draft[i].inferred?.filter((k) => k !== key),
        };
        t.parentElement?.querySelector("small")?.remove();
        persist();
        if (t.name === "provider") {
          const select = f.querySelector<HTMLSelectElement>('[name="model"]')!;
          select.innerHTML = options(
            models.filter((m) => m.provider === t.value).map((m) => m.name),
            draft[i].model,
          );
          select.parentElement?.querySelector("small")?.remove();
        }
      };
    });
  };
  render();
  el("add").onclick = () => {
    draft.push({ ...sample });
    persist();
    render();
    document
      .querySelectorAll("fieldset")
      .item(draft.length - 1)
      .scrollIntoView({ block: "center" });
  };
  el("extract").onclick = async () => {
    const b = el("extract") as HTMLButtonElement;
    b.disabled = true;
    el("aiStatus").textContent = "Reading workload…";
    try {
      draft = (
        await api("/intake", {
          text: (el("description") as HTMLTextAreaElement).value,
        })
      ).lines;
      persist();
      render();
      el("aiStatus").textContent =
        "Review each line and check inferred values before calculating.";
    } catch (e) {
      el("aiStatus").textContent =
        (e as Error).message + " You can continue manually.";
    } finally {
      b.disabled = false;
    }
  };
  el("work").onsubmit = async (e) => {
    e.preventDefault();
    const clean = draft.map((d) => {
      const copy = { ...d };
      delete copy.inferred;
      return copy;
    });
    const b = el("submit") as HTMLButtonElement;
    b.disabled = true;
    try {
      const { id } = await api("/reports", clean);
      location.assign("/r/" + id);
    } catch {
      results(clean, report(clean), "");
    }
  };
}

function results(
  lines: Line[],
  summary: ReturnType<typeof report>,
  id: string,
) {
  const { rows, total, final, saved, annual } = summary;
  const labels = {
    downgrade: "Model switch",
    routing: "Routing",
    batch: "Batch pricing",
    cache: "Prompt caching",
    commitment: "Commitment",
  };
  const keys = Object.keys(labels) as (keyof typeof labels)[];
  const sums = keys.map((k) => rows.reduce((s, r) => s + r.levers[k], 0));
  const low = saved < 50 || saved - sums[4] < 0.01;
  const high = saved > 1000;
  app.innerHTML = `<div class="row intro"><a href="/">← Workload editor</a>${id ? '<button class="secondary" id="copy">Copy public link →</button>' : "<strong>Offline estimate · sharing unavailable</strong>"}</div>
<div class="dark hero"><div><b class="eyebrow">POTENTIAL ANNUAL SAVINGS</b><h1>${usd(annual)}</h1><strong>${usd(saved)} / month · ${((saved / total) * 100).toFixed(1)}% lower</strong></div>
<div><p>Current / month</p><h2>${usd(total)}</h2></div><div><p>Optimized / month</p><h2>${usd(final)}</h2></div></div>
<p>Includes an assumed 20% Meterline commitment. Without it, estimated spend is ${usd(final + sums[4])}/month.</p>
${low ? '<p class="notice">Limited savings outside a commitment or under $50/month overall. Consider keeping your setup and watching prices.</p>' : ""}
${high && id ? '<p class="notice">Over $1,000/month in potential savings. <a id="call" href="#save">Request a Meterline capacity call →</a></p>' : ""}
<div class="layout results"><section><h2>Workload recommendations</h2>
${rows
  .map(({ base, chosen, route, options, final, floor, routeOnly }, i) => {
    const l = lines[i];
    return `<article class="panel"><div class="row"><h3><i>${i + 1}</i> ${l.task}</h3><strong>Save ${usd(base.list - final)}/mo</strong></div>
<p>${l.requests.toLocaleString("en-US")} requests · ${l.input} in / ${l.output} out · ${l.prefix}% repeated · ${l.batch}% flexible</p>
<h3>${base.m.name} (${usd(base.list)}) → ${route ? "30% to " + route.m.name : chosen.m.name} (${usd(final)})</h3>
<p>${route ? "Keep 70% on the current model and test the easiest 30% on an economy model." : chosen.m.name !== base.m.name ? "This is the lowest estimated cost meeting your " + tiers[floor].toLowerCase() + " floor without raising list spend." : base.tier < floor ? "Your model falls below the requested tier. The estimate keeps your current model. Review the higher-tier options below before switching." : "No eligible switch beats the current model under these assumptions."}</p>
<details class="breakdown"><summary>Monthly cost breakdown</summary>
<div class="row">Current list price <b>${usd(base.list)}</b></div>
${keys.map((k) => (rows[i].levers[k] > 0 ? `<div class="row">${labels[k]} <b>&minus;${usd(rows[i].levers[k])}</b></div>` : "")).join("")}
<div class="row">Estimated spend <b>${usd(final)}</b></div>
<p>Amounts are rounded independently.</p></details>
<h4>Top options · monthly before commitment</h4>
${options.map((o) => `<div class="option"><div><b>${o.m.name}</b> · ${tiers[o.tier]}<p>${o.m.note}</p></div><strong>${usd(o.net)}</strong></div>`).join("")}
${routeOnly && !route ? `<p>Routing alone after price levers could save ${usd(routeOnly)}. Excluded because switching wins.</p>` : ""}</article>`;
  })
  .join("")}</section>
<aside><div class="panel"><h3>Monthly savings</h3>${keys.map((k, i) => `<div class="bar"><div class="row">${labels[k]} <b>${usd(sums[i])}</b></div><div><div style="width:${(100 * sums[i]) / saved}%"></div></div></div>`).join("")}
<details><summary>How we calculated this</summary><p>We compare a full switch with routing 30% of balanced traffic, assuming roughly one in three requests is simple enough to isolate. Frontier traffic stays frontier when eligible. Test quality on your data.</p><p>Batch halves eligible deferred costs. Only live traffic gets cache credit, with one write per ten uses and a 4,096-token minimum. Commitment takes 20% off the remainder. Baseline assumes no existing discounts.</p></details></div>
${
  id
    ? `<form class="panel" id="save"><h3>Save your report</h3><p>Anyone with the link can view these estimates. Contact details stay private.</p><label>Email<input name="email" type="email" required maxlength="254"></label>
<label>Follow-up<select name="intent"><option value="report">Email report only</option>${high ? '<option value="call">Request a Meterline call</option>' : ""}${low ? '<option value="alerts">Tell me when prices drop</option>' : ""}</select></label>
<details><summary>Company details (optional)</summary><label>Company<input name="company" maxlength="90"></label><label>Role<input name="role" maxlength="60"></label><label>Monthly spend<select name="band">${options(["", "Under $500", "$500–5k", "$5k–25k", "$25k+"])}</select></label></details>
<button class="wide">Email report →</button><p id="status" role="status"></p></form>`
    : ""
}</aside></div>`;
  scrollTo(0, 0);
  if (!id) return;
  if (high)
    el("call").onclick = () => {
      document.querySelector<HTMLSelectElement>(
        '#save [name="intent"]',
      )!.value = "call";
    };
  el("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.origin + "/r/" + id);
      el("copy").textContent = "Link copied ✓";
    } catch {
      window.prompt("Copy public link", location.origin + "/r/" + id);
    }
  };
  el("save").onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const button = form.querySelector("button")!;
    button.disabled = true;
    try {
      const { sent } = await api("/leads", {
        id,
        ...Object.fromEntries(new FormData(form)),
      });
      el("status").textContent = sent
        ? "Report queued for delivery."
        : "Details saved. Email unavailable. Copy the public link above.";
    } catch (e) {
      el("status").textContent = (e as Error).message;
      button.disabled = false;
    }
  };
}
if (location.pathname === "/") editor();
else {
  const id = location.pathname.split("/")[2];
  api("/data/" + id)
    .then((d) => results(d.lines, d.summary, id))
    .catch(() => {
      app.innerHTML = '<p>Report unavailable. <a href="/">Open editor</a></p>';
    });
}
