# Automated checks

CI also runs scripts/netlify-ci.mjs against a disposable PostgreSQL 17 service. It applies the migration and invokes the Netlify function directly for readiness, report creation, data retrieval, social tags and PNG rendering. The script rejects any other database URL.

After the build, run `npm run smoke -- http://localhost:3000` against a running server. The script in `scripts/smoke.mjs` checks readiness, assets, report creation, saved inputs and totals, social tags and PNG dimensions. Supply the printed report UUID as a second argument after restarting to verify persistence. GitHub Actions runs both passes against the Docker image with a named volume.

Run npm ci and npm test with Node 24. The suite builds TypeScript and runs Node's test runner. After building, run a test file individually with node --test dist/core.test.js or node --test dist/api.test.js.

|Source|Test coverage|
|---|---|
|src/core.test.ts|1. Published token math with a $2,520 baseline|
|src/core.test.ts|2. Full batch leaves no cache savings|
|src/core.test.ts|3. A single request pays no hit discount|
|src/core.test.ts|4. Frontier traffic cannot route down|
|src/core.test.ts|5. Replacement uses its own cache only and reconciles to the commitment|
|src/core.test.ts|6. Weighted routing conserves spend|
|src/core.test.ts|7. Two lines annualize correctly|
|src/core.test.ts|8. Inferred fields pass validation|
|src/core.test.ts|9. Invented models, keys and inference labels fail|
|src/core.test.ts|10. Empty jobs and impossible percentages fail|
|src/core.test.ts|11. Every rate card, task and floor across three batch levels returns three eligible choices and nonnegative, fully reconciled contributions|
|src/api.test.ts|12. Reservation 401 is rejected|
|src/api.test.ts|13. Private leads stay out of public HTML and JSON, mock mail contains the correct URL and the PNG endpoint responds|
|src/api.test.ts|14. Valid mocked intake succeeds, malformed responses, oversized text and excessive requests fail|
|src/core.test.ts|15. Partial batch preserves 20 live requests and charges two writes|
|src/core.test.ts|16. Cache threshold and 128-token block boundaries|
|src/core.test.ts|17. DeepSeek window selection and lack of batch credit|
|src/api.test.ts|18. Readiness returns only status|
|src/api.test.ts|19. Reject private fields, nine workloads and foreign origins|
|src/postgres.test.ts|20. Apply the production migration in PGlite, save and retrieve a report, verify lead isolation and enforce a three-slot quota. Run node --test dist/postgres.test.js after building.|

The API suite uses in-memory SQLite and mock upstream HTTP. Local Chromium smoke checks also covered reload, manual fallback, adding a second provider, mobile overflow and email-disabled status. All 19 tests passed locally and on GitHub Actions for f01e345. The production image passed both smoke checks in CI. Live delivery and deployed Lighthouse remain unverified.
