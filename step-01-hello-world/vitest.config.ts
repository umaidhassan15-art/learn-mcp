// Runs the tests inside the real Workers runtime (via Miniflare), using the
// same wrangler config as `npm run dev` and `npm run deploy`.
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: "./wrangler.jsonc" } })],
});
