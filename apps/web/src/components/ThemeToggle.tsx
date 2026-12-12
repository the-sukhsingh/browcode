import { MoonBarIcon, SunBarIcon } from "./icons/bar-icons.js";
import { cn } from "cn";
import { toggleTheme, useTheme } from "@/lib/theme";

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={toggleTheme}
      className={cn(
        "btn-tactile grid size-7 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary",
        className,
      )}
    >
      {theme === "dark" ? <SunBarIcon className="size-4" /> : <MoonBarIcon className="size-4" />}
    </button>
  );
}
