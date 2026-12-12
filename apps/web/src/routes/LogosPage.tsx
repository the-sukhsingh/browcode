import { LOGO_OPTIONS, type LogoOption } from "../components/logo-options.js";

const SIZES = [48, 32, 24, 16];

/** A review page for logo candidates: each at large size, on light and dark, small, as a lockup and as a favicon. */
export function LogosPage() {
  return (
    <div className="h-full overflow-y-auto bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <header className="mb-8 flex flex-col gap-1">
          <h1 className="text-xl font-semibold">Logo options</h1>
          <p className="text-sm text-muted-foreground">
            Five flat marks. Each is shown large on light and dark, at four sizes, next to the name, and as a browser tab
            icon. Tell me the number you like and what to change.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {LOGO_OPTIONS.map((option) => (
            <Card key={option.id} option={option} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Card({ option }: { option: LogoOption }) {
  const { Mark } = option;
  return (
    <section className="flex flex-col overflow-hidden rounded-2xl bg-surface shadow-xs ring-1 ring-line">
      <div className="grid grid-cols-2">
        <div className="flex h-44 items-center justify-center bg-white">
          <Mark size={104} />
        </div>
        <div className="flex h-44 items-center justify-center bg-[#0b0c0f]">
          <Mark size={104} />
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold">
            {option.id}. {option.name}
          </h2>
          <p className="text-sm text-muted-foreground">{option.idea}</p>
        </div>

        <div className="flex items-end gap-4">
          {SIZES.map((s) => (
            <div key={s} className="flex flex-col items-center gap-1.5">
              <Mark size={s} />
              <span className="text-xs text-muted-foreground tabular-nums">{s}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg bg-background px-3 py-2 ring-1 ring-line">
          <div className="flex items-center gap-2">
            <Mark size={24} />
            <span className="text-sm font-semibold">Browcode</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-t-md bg-muted px-2.5 py-1 text-xs text-muted-foreground">
            <Mark size={16} />
            <span>Browcode</span>
          </div>
        </div>
      </div>
    </section>
  );
}
