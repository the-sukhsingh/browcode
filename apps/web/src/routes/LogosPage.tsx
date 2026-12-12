import { useEffect } from "react";
import {
  BLOCK_TOKENS,
  BlockIcon,
  CURRENT_FACE,
  WORDMARK_FACES,
  Wordmark,
  type WordmarkFace,
} from "../components/logo-options.js";

const FONT_LINKS = [
  "https://fonts.googleapis.com/css2?family=Antonio:wght@700&family=Michroma&display=swap",
  "https://api.fontshare.com/v2/css?f[]=clash-grotesk@600&f[]=technor@700&f[]=satoshi@700&f[]=supreme@700&display=swap",
];

/** Grounds for the review, as tokens: white and near-black. */
const GROUNDS = { "--ground-light": "#ffffff", "--ground-dark": "#0c0c0d" } as React.CSSProperties;

function useReviewFonts() {
  useEffect(() => {
    for (const href of FONT_LINKS) {
      if (document.querySelector(`link[href="${href}"]`)) continue;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    }
  }, []);
}

/** Review page for the Block logo's wordmark: the name set in each candidate face, on light and dark. */
export function LogosPage() {
  useReviewFonts();
  return (
    <div className="h-full overflow-y-auto bg-background text-foreground" style={{ ...GROUNDS, ...BLOCK_TOKENS }}>
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-10">
        <header className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold">Block: the wordmark</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            The Block icon with the name set in five typefaces. The current face is last for comparison. Pick a number.
          </p>
        </header>
        {WORDMARK_FACES.map((face) => (
          <Candidate key={face.id} face={face} />
        ))}
        <Candidate face={CURRENT_FACE} />
      </div>
    </div>
  );
}

function Candidate({ face }: { face: WordmarkFace }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">
          {face.id === 0 ? "Current" : face.id}. {face.name}
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          {face.why} {face.source}, free for commercial use.
        </p>
      </div>
      <div className="grid overflow-hidden rounded-2xl ring-1 ring-line md:grid-cols-2">
        {(["light", "dark"] as const).map((ground) => (
          <div
            key={ground}
            className="flex flex-col gap-8 p-8"
            style={{ background: ground === "light" ? "var(--ground-light)" : "var(--ground-dark)" }}
          >
            <div className="flex items-center gap-3">
              <BlockIcon size={44} />
              <Wordmark face={face} size={38} ground={ground} />
            </div>
            <div className="flex items-center gap-2">
              <BlockIcon size={22} />
              <Wordmark face={face} size={18} ground={ground} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
