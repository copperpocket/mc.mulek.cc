// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import node from "@astrojs/node";

// Pages are prerendered; only /api/whitelist runs on the server.
export default defineConfig({
  site: "https://mc.mulek.cc",
  vite: {
    plugins: [tailwindcss()],
  },
  output: "server",
  adapter: node({ mode: "standalone" }),
  server: {
    host: true,
    allowedHosts: ["mc.mulek.cc"],
  },
});
