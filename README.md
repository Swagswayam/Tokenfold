# Tokenfold

Tokenfold helps engineers and founders estimate how much of their monthly LLM bill they could cut. Compare up to eight workloads across six providers, inspect the assumptions and share an estimate with a teammate before committing to a migration.

[Watch the browser demo](media/demo.mp4) · [Deployment checklist](SUBMISSION.md) · Live URL pending hosting access

![Workload editor](media/editor.png)
![Savings dashboard](media/report.png)
![Model comparison](media/details.png)
<img src="media/mobile.png" alt="Mobile report" width="320">

## Quick start

Use Node 24 and npm in the project root.

```sh
npm ci
npm run build
npm start
```

Open http://localhost:3000. No keys are needed for manual reports. The example is editable. New reports are public to anyone with the link. Do not enter secrets. Clear browser site data to remove local drafts.

|Variable|Use|
|---|---|
|PORT|Defaults to 3000|
|PUBLIC_URL|Exact external origin, including scheme. Defaults to http://localhost:3000 at the default port|
|DB_PATH|Writable persistent SQLite path. Defaults to tokenfold.sqlite|
|DEEPSEEK_API_KEY|Dedicated server-side key for intake. Omit to disable|
|RESEND_API_KEY and MAIL_FROM|Transactional email key and verified sender. Without both, leads are saved and the UI reports that email was unavailable|
|TRUST_PROXY|Set to 1 only behind a single trusted proxy that overwrites or appends the actual client IP. Otherwise use the socket address|

Export variables in the shell or use the host's secret settings. No dotenv loader is required. Run npm run lint, npm run typecheck and npm test before pushing.

## Deploy

Push the repository to GitHub. On Render create a Docker web service from main with the included Dockerfile, one instance, a persistent volume mounted at /data writable by UID 1000, and health check path /. Set PUBLIC_URL to the HTTPS service origin. Configure the provider keys, sender and appropriate proxy setting. Check persistence through a restart, test a real inbox, inspect the share card and run Lighthouse mobile on the public URL. A disk-backed service may incur hosting costs. Never use an ephemeral filesystem for the daily cap.

## Decisions

1. Vanilla TypeScript keeps the browser small. Rebuilding a fieldset costs focus on provider changes, an acceptable initial trade for eight lines.
2. The server recomputes every shared report. A local calculation remains available when saving fails.
3. SQLite gives a durable atomic budget on one host. It limits horizontal scaling.
4. Batch takes precedence on flexible traffic. Giving up possible stackable discounts avoids assuming every provider permits them.
5. Snapshots preserve prices at creation time. Old links need a new calculation to reflect changed rates.

See [engineering notes](ARCHITECTURE.md), [prices](PRICING_SOURCES.md), [tiers](MODEL_TIERS.md), [tests](TESTS.md) and [AI disclosure](RETRO.md).
