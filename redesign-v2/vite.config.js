import { defineConfig } from "vite";

export default defineConfig({
  base: "/v2/",
  build: {
    outDir: "dist",
    assetsDir: "assets",
    emptyOutDir: true,
  },
  server: { host: "0.0.0.0" },
  preview: { host: "0.0.0.0", port: 4173, strictPort: true },
});
