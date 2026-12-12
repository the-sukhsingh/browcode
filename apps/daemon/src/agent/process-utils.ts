import { existsSync, statSync } from "node:fs";
import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";

/** Only npm-style .cmd/.bat shims need a shell on Windows; real executables must not use one. */
export function needsShell(command: string): boolean {
  return process.platform === "win32" && /\.(cmd|bat)$/i.test(command);
}

export function quoteForShell(command: string): string {
  return needsShell(command) && /\s/.test(command) ? `"${command}"` : command;
}

export function killTree(proc: ChildProcess): void {
  if (process.platform === "win32" && proc.pid) {
    try {
      spawn("taskkill", ["/pid", String(proc.pid), "/T", "/F"], { windowsHide: true });
      return;
    } catch {
      // fall through
    }
  }
  proc.kill();
}

/**
 * Resolve a command name to an executable on PATH (with PATHEXT on Windows).
 * An absolute or relative path is returned as is when the file exists.
 */
export function findOnPath(command: string): string | null {
  if (command.includes("/") || command.includes("\\")) {
    return existsSync(command) ? command : null;
  }
  const dirs = (process.env.PATH ?? "").split(path.delimiter).filter(Boolean);
  const exts =
    process.platform === "win32"
      ? (process.env.PATHEXT ?? ".EXE;.CMD;.BAT;.COM").split(";").filter(Boolean)
      : [""];
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, command + ext);
      try {
        if (statSync(candidate).isFile()) return candidate;
      } catch {
        // not here
      }
    }
  }
  return null;
}
