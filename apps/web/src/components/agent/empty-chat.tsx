import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/utils";
import { useBrowcodeStore } from "../../stores/browcode-store.js";
import { BrowcodeMark } from "../BrowcodeLogo.js";

/** What a new chat shows: a short prompt, a few starting points and one line of hints. */
export function EmptyChat({
  suggestions,
  onPick,
  disabled,
  compact = false,
  hint,
}: {
  suggestions: string[];
  onPick: (text: string) => void;
  disabled?: boolean;
  /** The narrow sidebar version: no logo, tighter rows. */
  compact?: boolean;
  hint: React.ReactNode;
}) {
  const workspace = useBrowcodeStore((s) => s.sessionInfo?.workspace.name);

  return (
    <div className={cn("mx-auto flex w-full max-w-md flex-col items-center text-center", compact ? "gap-5 py-6" : "gap-9 py-12")}>
      <div className="flex flex-col items-center gap-3">
        {!compact && <BrowcodeMark size={36} />}
        <div className="flex flex-col gap-1">
          <h2 className={cn("font-semibold text-foreground", compact ? "text-base" : "text-xl")}>What should we work on?</h2>
          {workspace && <p className="text-sm text-muted-foreground">{workspace}</p>}
        </div>
      </div>

      <ul className="w-full divide-y divide-border border-y border-border">
        {suggestions.map((s) => (
          <li key={s}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(s)}
              className={cn(
                "group flex w-full items-center justify-between gap-3 px-1 text-left text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-50",
                compact ? "min-h-9 py-1.5" : "h-11",
              )}
            >
              <span>{s}</span>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={14}
                strokeWidth={1.5}
                className="shrink-0 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
            </button>
          </li>
        ))}
      </ul>

      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
