import { Check as CheckIcon, Code2, GitBranch, Lock, QrCode, Terminal } from "lucide-react";
import { useCallback } from "react";
import { BrowcodeMark } from "@/components/BrowcodeLogo";
import { useTheme } from "@/lib/theme";
import {
  Badge,
  Button,
  Card,
  Caret,
  Check,
  Code,
  Collapse,
  Field,
  Prompt,
  Spinner,
  Stage,
  States,
  Window,
  type Act,
} from "./stageshow/kit";
import { Row } from "./stageshow/kit/parts/Row";
import "./setup-steps.css";

const steps = [
  {
    id: "start",
    title: "Start in your project folder",
    body: "Run npx browcode . on your computer or VM.",
    icon: Terminal,
  },
  {
    id: "pair",
    title: "Pair your browser",
    body: "Open the link from your terminal or scan the QR code on your phone.",
    icon: QrCode,
  },
  {
    id: "work",
    title: "Get to work",
    body: "Edit files, run tests and ask your agent questions from the same workspace.",
    icon: Code2,
  },
] as const;

type S1 = { cmd: string; ready: boolean };
const s1Init: S1 = { cmd: "", ready: false };
const s1Poster: S1 = { cmd: "npx browcode .", ready: true };
async function s1Script(a: Act<S1>) {
  await a.wait(380);
  await a.type("cmd", "npx browcode .", { interval: 48 });
  await a.wait(280);
  await a.set({ ready: true });
  await a.wait(2400);
}

type S2 = { code: string; status: "idle" | "connecting" | "connected" };
const s2Init: S2 = { code: "", status: "idle" };
const s2Poster: S2 = { code: "7K2-QX9-41F", status: "connected" };
async function s2Script(a: Act<S2>) {
  await a.wait(450);
  await a.move("field");
  await a.click();
  await a.type("code", "7K2-QX9-41F", { interval: 46 });
  await a.wait(260);
  await a.move("connect");
  await a.click();
  await a.set({ status: "connecting" });
  await a.wait(680);
  await a.set({ status: "connected" });
  await a.move("rest");
  await a.wait(2200);
}

type S3 = { saved: boolean; tested: boolean };
const s3Init: S3 = { saved: false, tested: false };
const s3Poster: S3 = { saved: true, tested: true };
async function s3Script(a: Act<S3>) {
  await a.wait(600);
  await a.set({ saved: true });
  await a.wait(550);
  await a.set({ tested: true });
  await a.wait(2500);
}

function BootStage() {
  const script = useCallback(s1Script, []);
  return (
    <Stage
      width={348}
      height={240}
      initial={s1Init}
      poster={s1Poster}
      script={script}
      play="loop"
      theme="dark"
      greys="cool"
      fidelity="realistic"
      className="hw-stage-box"
    >
      {(s) => (
        <Window
          className="hw-win"
          title="~/storefront"
          toolbar={
            <States
              value={s.ready ? "ready" : "boot"}
              align="end"
              states={{
                boot: <Badge dot>Starting</Badge>,
                ready: (
                  <Badge dot tone="success">
                    Ready
                  </Badge>
                ),
              }}
            />
          }
        >
          <div className="hw-term-body">
            <Prompt>
              {s.cmd}
              <Caret still={s.ready} />
            </Prompt>
            <Collapse open={s.ready}>
              <div className="hw-term-out">
                <Row
                  pad={8}
                  lead={<Lock size={13} />}
                  title="E2EE room ready"
                  meta={<Badge>7K2-QX9-41F</Badge>}
                />
                <Row
                  pad={8}
                  lead={<QrCode size={13} />}
                  title="Open link or scan QR"
                />
              </div>
            </Collapse>
          </div>
        </Window>
      )}
    </Stage>
  );
}

function PairStage() {
  const theme = useTheme();
  const script = useCallback(s2Script, []);
  return (
    <Stage
      width={348}
      height={240}
      initial={s2Init}
      poster={s2Poster}
      script={script}
      play="loop"
      cursor={{ at: "rest" }}
      theme={theme}
      greys="cool"
      fidelity="realistic"
      className="hw-stage-box"
    >
      {(s) => (
        <Card className="hw-pair-card" lift>
          <div className="hw-pair-head">
            <div className="hw-pair-brand">
              <BrowcodeMark size={20} />
              <span>Pair workspace</span>
            </div>
            <States
              value={s.status === "connected" ? "ok" : "wait"}
              align="end"
              states={{
                wait: <Badge>Relay</Badge>,
                ok: (
                  <Badge dot tone="success">
                    Encrypted
                  </Badge>
                ),
              }}
            />
          </div>
          <Field
            data-target="field"
            label="Pairing code"
            value={s.code}
            placeholder="XXX-XXX-XXX"
          />
          <Button
            data-target="connect"
            variant="primary"
            className="hw-pair-btn"
          >
            <States
              value={s.status}
              states={{
                idle: <span>Connect</span>,
                connecting: (
                  <span className="hw-btn-row">
                    <Spinner size={13} /> Connecting
                  </span>
                ),
                connected: (
                  <span className="hw-btn-row">
                    <Check on size={13} /> Connected
                  </span>
                ),
              }}
            />
          </Button>
          <div data-target="rest" className="hw-rest" />
        </Card>
      )}
    </Stage>
  );
}

function WorkStage() {
  const theme = useTheme();
  const script = useCallback(s3Script, []);
  return (
    <Stage
      width={348}
      height={240}
      initial={s3Init}
      poster={s3Poster}
      script={script}
      play="loop"
      theme={theme}
      greys="cool"
      fidelity="realistic"
      className="hw-stage-box"
    >
      {(s) => (
        <Window
          className="hw-win"
          title="cart.ts"
          toolbar={
            <States
              value={s.saved ? "saved" : "editing"}
              align="end"
              states={{
                editing: <Badge dot>Editing</Badge>,
                saved: (
                  <Badge dot tone="success">
                    Saved
                  </Badge>
                ),
              }}
            />
          }
        >
          <div className="hw-work-body">
            <Code
              start={14}
              lines={[
                "export function total(items) {",
                "  return items.reduce((a, b) => a + b.price, 0);",
                "}",
              ]}
            />
            <Collapse open={s.tested}>
              <div className="hw-work-foot">
                <Row
                  pad={8}
                  lead={<CheckIcon size={13} />}
                  title="12 tests passed"
                  meta={
                    <span className="hw-branch-meta">
                      <GitBranch size={12} /> main
                    </span>
                  }
                />
              </div>
            </Collapse>
          </div>
        </Window>
      )}
    </Stage>
  );
}

export function SetupSteps() {
  return (
    <div className="hw-grid">
      {steps.map(({ id, title, body, icon: Icon }, index) => (
        <div className="hw-col" key={id}>
          <div className="hw-node-row">
            <span className="hw-node">
              <Icon size={17} />
            </span>
            {index < steps.length - 1 && <span className="hw-connector" aria-hidden="true" />}
          </div>
          <h3 className="hw-title">{title}</h3>
          <p className="hw-body">{body}</p>
          <div className="hw-stage" aria-hidden="true">
            {id === "start" && <BootStage />}
            {id === "pair" && <PairStage />}
            {id === "work" && <WorkStage />}
          </div>
        </div>
      ))}
    </div>
  );
}
