import { readFile, mkdir, writeFile } from "node:fs/promises";
const html = await readFile("dist/index.html", "utf8");
const data = JSON.parse(await readFile("public/content.json", "utf8"));
for (const slug of new Set([
  "admin", "about", "skills", "education", "projects", "certifications", "resume", "contact",
  ...data.pages
    .filter((p) => !p.hidden && p.id !== data.homepage)
    .map((p) => p.slug),
])) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
    throw Error("Invalid route " + slug);
  await mkdir("dist/" + slug, { recursive: true });
  await writeFile("dist/" + slug + "/index.html", html);
}
await writeFile("dist/404.html", html);
