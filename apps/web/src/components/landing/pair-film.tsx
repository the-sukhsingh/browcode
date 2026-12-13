import { AgentLogo } from "@/components/agent/agent-logo";
import { BrowcodeMark } from "@/components/BrowcodeLogo";
import { useTheme } from "@/lib/theme";
import {
  Badge,
  Bar,
  Caret,
  Code,
  Collapse,
  Prompt,
  Spinner,
  Stage,
  States,
  Stream,
  Window,
  type Act,
} from "./stageshow/kit";
import "./pair-film.css";

/**
 * The hero: Browcode doing its job, drawn with the Stageshow kit. A terminal on a VM starts the
 * daemon and prints a code; the browser pastes it, connects, and the workspace opens with the
 * agent answering in it. Plays once when it scrolls into view and holds on the answer. The
 * poster (reduced motion, first paint) is that final frame.
 *
 * Real strings: the command, the code, Connect, the file name, the question and the answer. The
 * rest is placeholder bars on purpose, so the eye stays on the story.
 */

const CODE = "7K2-QX9-41F";
const QUESTION = "Where is the pairing secret checked?";
const ANSWER =
  "In parsePairingFragment, handshake.ts line 61. It splits the fragment into room id and secret, and rejects either part if it is too short to be random.";
const WORDS = ANSWER.split(" ").length;

const SOURCE = [
  "export function parsePairingFragment(input: string) {",
  '  const trimmed = input.trim().replace(/^#/, "");',
  '  const dotIdx = trimmed.indexOf(".");',
  "  const roomId = trimmed.slice(0, dotIdx);",
  "  const secret = trimmed.slice(dotIdx + 1);",
  "  if (!/^[A-Za-z0-9_-]{16,}$/.test(secret)) {",
  '    throw new Error("Invalid pairing token");',
  "  }",
  "  return { roomId, secret };",
  "}",
];

type Phase = "pair" | "connecting" | "ide";

type S = {
  command: string;
  ran: boolean;
  field: string;
  phase: Phase;
  paired: boolean;
  lines: number;
  asked: boolean;
  thinking: boolean;
  words: number;
};

const initial: S = {
  command: "",
  ran: false,
  field: "",
  phase: "pair",
  paired: false,
  lines: 0,
  asked: false,
  thinking: false,
  words: 0,
};

const poster: S = {
  command: "npx browcode ./app",
  ran: true,
  field: CODE,
  phase: "ide",
  paired: true,
  lines: SOURCE.length,
  asked: true,
  thinking: false,
  words: WORDS,
};

async function script(a: Act<S>) {
  await a.wait(700);
  a.mark("start");
  await a.type("command", "npx browcode ./app", { interval: 45 });
  await a.wait(250);
  await a.key("enter");
  await a.set({ ran: true });
  await a.wait(900);

  a.mark("paste");
  await a.move("field");
  await a.click();
  await a.type("field", CODE, { interval: 55 });
  await a.wait(250);
  await a.move("connect");
  await a.click();
  await a.set({ phase: "connecting" });
  await a.wait(1000);
  await a.set({ paired: true });
  await a.wait(350);

  a.mark("open");
  await a.set({ phase: "ide" });
  await a.wait(300);
  for (let i = 1; i <= SOURCE.length; i++) {
    a.put({ lines: i });
    await a.wait(45);
  }
  await a.move("rest");
  await a.wait(500);

  a.mark("ask");
  await a.set({ asked: true, thinking: true });
  await a.wait(1100);
  a.put({ thinking: false });
  for (let i = 1; i <= WORDS; i++) {
    a.put({ words: i });
    await a.wait(42);
  }
  await a.wait(2600);
}

export function PairFilm() {
  const theme = useTheme();
  return (
    <Stage
      width={1080}
      height={560}
      compact={{ below: 720, width: 358, height: 540 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      cursor={{ at: { wide: { x: 760, y: 470 }, compact: { x: 250, y: 500 } } }}
      theme={theme === "dark" ? "dark" : "light"}
      className="pf"
    >
      {(s, _rect, layout) => (
        <>
          <Window url="browcode.app/ide" urlShape="pill" className="pf-browser" data-phase={s.phase}>
            <div className="pf-viewport">
              {/* Before pairing: the pairing page */}
              <div className="pf-pair" aria-hidden={s.phase === "ide"}>
                <BrowcodeMark size={28} />
                <div className="pf-pair-title">Connect to Browcode</div>
                <div className="pf-field" data-target="field" data-cursor="ibeam" data-filled={s.field ? true : undefined}>
                  {s.field || <span className="pf-placeholder">Pairing link or code</span>}
                  {s.phase === "pair" && s.field ? <span className="pf-field-caret" /> : null}
                </div>
                <div className="pf-connect" data-target="connect" data-cursor="pointer" data-busy={s.phase !== "pair" || undefined}>
                  <States
                    value={s.phase === "pair" ? "idle" : "busy"}
                    states={{
                      idle: <span>Connect</span>,
                      busy: (
                        <span className="pf-busy">
                          <Spinner size={12} />
                          Connecting
                        </span>
                      ),
                    }}
                  />
                </div>
              </div>

              {/* After pairing: the workspace */}
              <div className="pf-ide" aria-hidden={s.phase !== "ide"}>
                <div className="pf-topbar">
                  <BrowcodeMark size={16} />
                  <Bar w={56} h={6} tone={3} />
                  <span className="pf-branch">main</span>
                  <span className="pf-spacer" />
                  <Badge tone="success" dot>
                    Encrypted
                  </Badge>
                </div>
                <div className="pf-panes">
                  {layout === "wide" ? (
                    <aside className="pf-tree">
                      {[62, 48, 70, 40].map((w, i) => (
                        <div key={i} className="pf-tree-row">
                          <Bar w={10} h={10} r={2} tone={2} />
                          <Bar w={w} h={6} tone={2} />
                        </div>
                      ))}
                      <div className="pf-tree-row" data-selected>
                        <span className="pf-ts">TS</span>
                        <span className="pf-tree-name">handshake.ts</span>
                      </div>
                      {[52, 66, 44].map((w, i) => (
                        <div key={`b${i}`} className="pf-tree-row">
                          <Bar w={10} h={10} r={2} tone={2} />
                          <Bar w={w} h={6} tone={2} />
                        </div>
                      ))}
                    </aside>
                  ) : null}
                  {layout === "wide" ? (
                    <section className="pf-editor">
                      <div className="pf-tab">handshake.ts</div>
                      <Code lines={SOURCE} start={60} count={s.lines} className="pf-code" />
                    </section>
                  ) : null}
                  <section className="pf-agent">
                    <div className="pf-agent-head">
                      <AgentLogo id="opencode" className="size-3.5 text-foreground" />
                      <span>OpenCode</span>
                    </div>
                    <div className="pf-thread">
                      <Collapse open={s.asked} reveal="drop" from="below">
                        <div className="pf-q">{QUESTION}</div>
                      </Collapse>
                      <Collapse open={s.asked && s.thinking}>
                        <div className="pf-thinking">Reading handshake.ts</div>
                      </Collapse>
                      <Collapse open={s.asked && !s.thinking && s.words > 0}>
                        <Stream className="pf-answer" text={ANSWER} count={s.words} />
                      </Collapse>
                    </div>
                    <div className="pf-composer">
                      <Bar w="58%" h={6} tone={2} />
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </Window>

          <Window chrome="terminal" title="dev-vm — zsh" className="pf-term">
            <div className="ss-term pf-term-body">
              <Prompt path="~/app">
                {s.command}
                {!s.ran ? <Caret /> : null}
              </Prompt>
              <Collapse open={s.ran}>
                <div className="dim">Daemon ready, end-to-end encrypted</div>
                <div>
                  Pair code <span className="pf-term-code">{CODE}</span>
                </div>
              </Collapse>
              <Collapse open={s.paired}>
                <div className="ok">Browser paired over WebRTC</div>
              </Collapse>
            </div>
          </Window>

          <span data-target="rest" style={{ position: "absolute", left: layout === "wide" ? 760 : 250, top: layout === "wide" ? 470 : 500 }} />
        </>
      )}
    </Stage>
  );
}
