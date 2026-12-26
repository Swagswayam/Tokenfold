# Architecture

```mermaid
flowchart TD
  A[Browser editor] --> B{Input method}
  B -->|Description| C[Quota and DeepSeek JSON]
  C --> D[Zod validation]
  D -->|Success| E[Editable review]
  D -->|Failure| F[Manual entry]
  B -->|Manual| F
  F --> E
  E --> G[Server cost engine]
  G --> H[(SQLite snapshots)]
  H --> I[Public report and PNG]
  I --> J[Optional private lead]
  J --> K[(SQLite leads)]
  J --> L[Resend]
```

## Netlify deployment

The diagram shows the local Docker path. The Netlify build serves the editor and three browser modules statically. Seven routes use a single function that passes a Web Request and the platform client IP to the shared TypeScript handler. PostgreSQL replaces SQLite for reports, private leads and counters. Each reservation uses one conditional upsert and returns a row only when accepted. A database failure prevents dispatch. Local and hosted storage remain independent.

## Boundaries

One Node 24 service serves vanilla TypeScript compiled to ES modules. The editor needs a few event handlers and a small fixed catalog. Keeping a framework out avoids hydration and a second build pipeline. The same pure engine runs in the browser if saving fails. Only structured lines go to the report endpoint. Unknown keys are rejected. The results endpoint returns an immutable calculation with a random UUID. HTML card tags and Sharp's PNG use the stored annual savings. Leads reference that ID separately. Raw descriptions go to DeepSeek only on request and are never inserted into SQLite. Browser storage holds the structured draft. Data remains until operator deletion. Establish a retention policy and deletion contact before public use.

## Pricing order

For each candidate multiply requests by the sum of token counts times respective rates, divided by a million. Compare the cheapest eligible switch that does not raise list spend against holding and a 70/30 split. The split is a pilot assumption that about one in three balanced requests is routine enough to classify reliably. Validate with labeled traffic first. The two migration strategies are mutually exclusive. If the current model misses the floor and every qualifying upgrade costs more, show the shortfall instead of inventing a cheaper upgrade.

Allocate list savings to the chosen migration. Batch halves eligible flexible traffic. Only synchronous requests can earn prefix savings. Round prefixes down to 128-token blocks, require 4,096 tokens and charge one write for each group of up to ten calls. Cache credit equals hits times the read discount less write premiums, floored at zero. These are conservative scenario rules, not universal provider thresholds. Routing blends each model's per-request economics proportionally. Apply the fictional 20% commitment last. Before rounding, each chart amount plus final spend equals list spend. Token counts include billed reasoning. The estimate excludes tool calls, storage, taxes, existing deals and tokenizer differences.

## Limits

JSON bodies stop at 16 KiB. Each IP gets six intake attempts, five leads and sixty reports per fixed UTC hour. SQLite stores hashed IP keys and prunes expired counters. Intake accepts 1,800 UTF-16 units. At most 5,400 UTF-8 bytes plus the short fixed prompt and framing fit a conservative 10,000-token input allowance for this byte-backed tokenizer. A dedicated deepseek-flash call at peak costs at most (10,000 × $0.30 + 1,600 × $1.20) / 1,000,000 = $0.00492 under the checked schedule. The atomic reservation happens before dispatch, including failures. With 400 slots per UTC day the modeled ceiling is $1.968, or $3.936 across two adjacent full buckets. No retries. Timeout is ten seconds. Missing keys, malformed responses and exhausted budgets leave manual entry available. Resend has an eight-second timeout. Keep the key exclusive to this service and disable intake before price changes invalidate the bound. A restored or erased counter database invalidates the cap.

## At 10,000 reports per day

Move snapshots, expiring limits and the global quota to shared Postgres transactions before adding replicas. Cache immutable PNGs by ID at the edge. Queue transactional email with idempotency per report and address. Measure p95 compute time separately from intake latency, monitor rate-limit rejections and track storage growth. Keep workloads and contact fields out of telemetry. Add deletion and unsubscribe flows before automating price alerts.
