import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
  },
  optimizeDeps: {
    include: ["monaco-editor", "@xterm/xterm", "@xterm/addon-fit"],
  },
});
