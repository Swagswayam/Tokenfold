# Automated checks

Run npm ci and npm test with Node 24. The suite builds TypeScript and runs Node's test runner. After building, run either file individually with node --test dist/core.test.js or node --test dist/api.test.js.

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

The API suite uses in-memory SQLite and mock upstream HTTP. Local Chromium smoke checks also covered reload, manual fallback, adding a second provider, mobile overflow and email-disabled status. Live provider delivery, hosted CI and deployed Lighthouse remain unverified.
