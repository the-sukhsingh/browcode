import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const webDir = path.join(repoRoot, "apps", "web");
const outDir = path.join(webDir, "dist-vercel");

const projectName = (process.env.VERCEL_PROJECT_NAME || "").toLowerCase();

let webScript = "build";
let sourceDirName = "dist";

if (projectName.includes("app")) {
  webScript = "build:app";
  sourceDirName = "dist-app";
} else if (projectName.includes("landing")) {
  webScript = "build:landing";
  sourceDirName = "dist-landing";
}

console.log(
  `[vercel-build] VERCEL_PROJECT_NAME=${projectName || "(unset)"} -> running @browcode/web ${webScript}`,
);

execSync(
  "pnpm --filter @browcode/crypto --filter @browcode/protocol --filter @browcode/relay --filter @browcode/transport-client build",
  {
    cwd: repoRoot,
    stdio: "inherit",
  },
);

execSync(`pnpm --filter @browcode/web ${webScript}`, {
  cwd: repoRoot,
  stdio: "inherit",
});

const sourceDir = path.join(webDir, sourceDirName);
if (!fs.existsSync(sourceDir)) {
  throw new Error(`[vercel-build] Expected build output at ${sourceDir}`);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.cpSync(sourceDir, outDir, { recursive: true });
console.log(`[vercel-build] Copied ${sourceDirName} -> apps/web/dist-vercel`);
