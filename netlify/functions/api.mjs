import html from "../../dist/template.js";
import { handle } from "../../dist/handler.js";
import { postgres } from "../../dist/postgres.js";
let db;
export default async function api(request, context) {
  const origin = new URL(
    process.env.PUBLIC_URL || process.env.URL || request.url,
  ).origin;
  db ??= postgres();
  return handle(request, origin, context.ip, db, html);
}
export const config = {
  path: [
    "/healthz",
    "/reports",
    "/leads",
    "/intake",
    "/r/:id",
    "/data/:id",
    "/card/:id",
  ],
};
