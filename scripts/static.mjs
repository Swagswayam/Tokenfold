import { mkdir, copyFile, readFile, writeFile } from "node:fs/promises";
await mkdir("site", { recursive: true });
for (const file of [
  "index.html",
  "style.css",
  "app.js",
  "catalog.js",
  "engine.js",
]) {
  const folder = file.endsWith(".js") ? "dist" : "public";
  await copyFile(folder + "/" + file, "site/" + file);
}

const html = await readFile("public/index.html", "utf8");
await writeFile(
  "dist/template.js",
  "export default " + JSON.stringify(html) + ";\n",
);
