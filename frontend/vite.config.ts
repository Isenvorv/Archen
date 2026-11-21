import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: { outDir: "dist", sourcemap: false },
  resolve: {
    alias: {
      "satellite.js": path.resolve(__dirname, "src/lib/satellite-clean.js"),
    },
  },
});
