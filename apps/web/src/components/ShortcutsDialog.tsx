import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { SHORTCUTS } from "../lib/shortcuts.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";

/** Lists the shortcuts that work in the current mode. Opened with the keyboard button or Ctrl+/. */
export function ShortcutsDialog() {
  const open = useBrowcodeStore((s) => s.shortcutsOpen);
  const setOpen = useBrowcodeStore((s) => s.setShortcutsOpen);
  const mode = useBrowcodeStore((s) => s.appMode);

  const groups = new Map<string, typeof SHORTCUTS>();
  for (const s of SHORTCUTS) {
    if (!s.modes.includes(mode)) continue;
    groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>{mode === "agent" ? "Agent mode" : "IDE mode"}</DialogDescription>
        </DialogHeader>
        <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto">
          {[...groups.entries()].map(([group, items]) => (
            <section key={group}>
              <h3 className="mb-1.5 text-xs font-medium text-muted-foreground">{group}</h3>
              <ul className="flex flex-col">
                {items.map((s) => (
                  <li key={s.id} className="flex h-8 items-center justify-between gap-3 text-sm">
                    <span>{s.label}</span>
                    <span className="flex shrink-0 items-center gap-0.5">
                      {s.keys.map((k, i) => (
                        <Kbd key={`${k}${i}`}>{k}</Kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
