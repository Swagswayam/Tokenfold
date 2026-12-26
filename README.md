# Tokenfold

Tokenfold helps engineers and founders estimate how much of their monthly LLM bill they could cut. Compare up to eight workloads across six providers, inspect the assumptions and share an estimate with a teammate before committing to a migration.

[Watch the browser demo](media/demo.mp4) · [Deployment checklist](SUBMISSION.md) · [Open Tokenfold](https://tokenfold-swagswayam.netlify.app/)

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
|PUBLIC_URL|Exact external origin, including scheme. Defaults to the Railway public domain, Render external URL or local origin, in that order|
|DB_PATH|Writable persistent SQLite path. Defaults to tokenfold.sqlite|
|DEEPSEEK_API_KEY|Dedicated server-side key for intake. Omit to disable|
|RESEND_API_KEY and MAIL_FROM|Transactional email key and verified sender. Without both, leads are saved and the UI reports that email was unavailable|
|TRUST_PROXY|Set to 1 only behind a single trusted proxy that overwrites or appends the actual client IP. Otherwise use the socket address|

Export variables in the shell or use the host's secret settings. No dotenv loader is required. Run npm run lint, npm run typecheck and npm test before pushing.

## Deploy

### Netlify with managed PostgreSQL

[Production](https://tokenfold-swagswayam.netlify.app/) runs application revision 5c6ef06 on the Free plan. The CLI remote build used a clean GitHub source snapshot in Netlify Git. Future GitHub pushes require a new deployment unless continuous deployment is configured. On December 26, 2026 the signed-out mobile Lighthouse run scored 100 performance, 100 accessibility and 92 best practices.

Use the repository root as the base directory on a Free team. The build in `netlify.toml` compiles TypeScript and copies only browser files into `site/`. Leave production access public. Netlify applies the schema in `netlify/database/migrations/` and supplies the database connection. Verify that the database is provisioned before testing. The function uses Netlify's client IP and production URL. Do not set DB_PATH or TRUST_PROXY here. Set PUBLIC_URL only for a custom origin.

Keep paid intake keys scoped to production. Use one production database for the quota and a dedicated key. Redeploy after configuring secrets. Check the project usage dashboard because exhausting the free allowance pauses the site. Old SQLite reports are not copied to PostgreSQL.

### Docker with persistent SQLite

For Railway, use the Free plan only if available in your workspace. Connect this repository's main branch as a single Docker service. Attach one persistent volume at `/data` before enabling intake. Generate an HTTPS domain, configure `/healthz` as the health check and redeploy. Verify the logged origin against the browser URL. Use `PUBLIC_URL` for a custom domain. Configure keys through service variables. Check proxy behavior before enabling `TRUST_PROXY`. Monitor disk space and remaining free usage.

After building locally, run `npm run smoke -- https://YOUR-DOMAIN`. This creates a public report using the built-in example. Restart the service, then run `npm run smoke -- https://YOUR-DOMAIN REPORT_UUID` with the ID from the printed link. Both runs should return the same link. The check sends no mail and makes no AI calls.

### Render

On Render create a Docker web service from main with the included Dockerfile, one instance, a persistent volume mounted at /data writable by UID 1000, and health check path /healthz. This checks SQLite reads. Verify writes separately by saving a report. Set PUBLIC_URL to the HTTPS service origin. Configure the provider keys, sender and appropriate proxy setting. Check persistence through a restart, test a real inbox, inspect the share card and run Lighthouse mobile on the public URL. A disk-backed service may incur hosting costs. Never use an ephemeral filesystem for the daily cap.

## Decisions

1. Vanilla TypeScript keeps the browser small. Changing provider updates only the dependent model menu to preserve keyboard focus.
2. The server recomputes every shared report. A local calculation remains available when saving fails.
3. SQLite keeps local and Docker setup small. Netlify uses PostgreSQL to share atomic quotas across function instances.
4. Batch takes precedence on flexible traffic. Giving up possible stackable discounts avoids assuming every provider permits them.
5. Snapshots preserve prices at creation time. Old links need a new calculation to reflect changed rates.

See [engineering notes](ARCHITECTURE.md), [prices](PRICING_SOURCES.md), [tiers](MODEL_TIERS.md), [tests](TESTS.md) and [AI disclosure](RETRO.md).
