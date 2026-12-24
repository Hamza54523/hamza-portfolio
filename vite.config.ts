import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { SiteSchema } from "./src/model";
export default defineConfig(({ command }) => {
  if (command === "build") {
    for (const name of ["content.json", "default-content.json"]) {
      const site = SiteSchema.parse(
        JSON.parse(readFileSync(resolve("public", name), "utf8")),
      );
      for (const asset of site.assets) {
        if (
          !asset.path ||
          !/^assets\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(asset.path)
        )
          throw Error(
            name + ": Asset requires a safe static path: " + asset.name,
          );
        const stat = statSync(resolve("public", asset.path));
        if (!stat.isFile() || stat.size !== asset.size)
          throw Error(
            name + ": Asset missing or byte size changed: " + asset.name,
          );
      }
    }
  }
  return {
    base: process.env.VITE_BASE_PATH || "/",
    plugins: [react(), tailwindcss()],
  };
});
