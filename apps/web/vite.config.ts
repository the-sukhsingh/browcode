import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  const siteMode = mode === "landing" || mode === "app" ? mode : "all";
  const outDir = siteMode === "all" ? "dist" : `dist-${siteMode}`;

  return {
    plugins: [react(), tailwindcss()],
    define: {
      "import.meta.env.VITE_SITE_MODE": JSON.stringify(siteMode),
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 3000,
    },
    build: {
      outDir,
    },
    optimizeDeps: {
      include: ["monaco-editor", "@xterm/xterm", "@xterm/addon-fit"],
    },
  };
});
