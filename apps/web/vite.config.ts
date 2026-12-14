import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import {
  SEO_TITLE,
  getAppHeadTags,
  getLandingHeadTags,
  getLandingSemanticFallback,
} from "./src/lib/seo";

function browcodeSeoPlugin(siteMode: "landing" | "app" | "all"): Plugin {
  const isAppOnly = siteMode === "app";
  return {
    name: "browcode-seo",
    transformIndexHtml(html) {
      const title = isAppOnly ? "Browcode Workspace" : SEO_TITLE;
      let nextHtml = html.replace("<title>Browcode</title>", `<title>${title}</title>`);
      if (!isAppOnly) {
        nextHtml = nextHtml.replace(
          '<div id="root"></div>',
          `<div id="root">${getLandingSemanticFallback()}\n    </div>`,
        );
      }
      return {
        html: nextHtml,
        tags: isAppOnly ? getAppHeadTags() : getLandingHeadTags(),
      };
    },
  };
}

export default defineConfig(({ mode }) => {
  const siteMode = mode === "landing" || mode === "app" ? mode : "all";
  const outDir = siteMode === "all" ? "dist" : `dist-${siteMode}`;

  return {
    plugins: [react(), tailwindcss(), browcodeSeoPlugin(siteMode)],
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
