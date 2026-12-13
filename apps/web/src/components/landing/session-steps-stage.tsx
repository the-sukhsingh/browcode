import { BrowcodeMark } from "@/components/BrowcodeLogo";
import { useTheme } from "@/lib/theme";
import {
  Badge,
  Bar,
  Card,
  Check,
  Code,
  Connector,
  Icon,
  Prompt,
  Stage,
  States,
  Window,
  type Act,
} from "./stageshow/kit";
import "./session-steps-stage.css";

const CODE_PREVIEW = [
  "const session = pair({",
  "  txKey, rxKey,",
  "  link: webrtc ?? ws,",
  "});",
];

type S = { arrived: boolean };
const initial: S = { arrived: false };
const poster: S = { arrived: true };

const enterScript = async (a: Act<S>) => {
  await a.wait(160);
  await a.set({ arrived: true });
};

/**
 * "Four moves from a folder to a session" built with the Stageshow kit.
 * Desktop passes the scroll-driven `step` (0..3) into one persistent Stage;
 * mobile renders each step card at `compact` (358px) with its own entrance.
 */
export function SessionStepsStage({ step }: { step: number }) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(3, step));

  return (
    <Stage
      width={520}
      height={440}
      compact={{ below: 420, width: 358, height: 340 }}
      initial={initial}
      poster={poster}
      script={enterScript}
      play="once"
      theme={theme === "dark" ? "dark" : "light"}
      className="sss"
    >
      {(s, rect, layout) => {
        const compact = layout === "compact";
        const daemon = rect("daemon");
        const relay = rect("relay");
        const browser = rect("browser");
        const ready = daemon.width > 0 && relay.width > 0 && browser.width > 0;
        const showConn = ready && (s.arrived || clamped > 0);

        // Direct WebRTC curve in Step 3 (wide and compact)
        const directFrom = compact
          ? { x: daemon.x + daemon.width * 0.5, y: daemon.y + daemon.height }
          : { x: daemon.x + daemon.width, y: daemon.y + 92 };
        const directTo = compact
          ? { x: daemon.x + daemon.width * 0.5, y: browser.y }
          : { x: browser.x + 148, y: browser.y };
        const packetPath = compact
          ? `M${directFrom.x} ${directFrom.y}L${directTo.x} ${directTo.y}`
          : `M${directFrom.x} ${directFrom.y}H${directTo.x - 8}Q${directTo.x} ${directFrom.y} ${directTo.x} ${directFrom.y + 8}V${directTo.y}`;

        return (
          <>
            {/* 1. Daemon terminal on your machine */}
            <Window
              chrome="terminal"
              title="dev-vm — zsh"
              className="sss-daemon"
              data-target="daemon"
              data-lead={clamped === 0 || clamped === 2 || undefined}
            >
              <div className="ss-term sss-term-body">
                <Prompt path="~/app">npx browcode ./app</Prompt>
                <div>
                  Room r_8f2a · <span className="sss-term-code">7K2-QX9-41F</span>
                </div>
                {clamped === 0 || clamped === 1 ? (
                  <div className="dim">
                    /connect<span className="sss-term-frag">#7fK2q9vA</span>
                  </div>
                ) : clamped === 2 ? (
                  <div>X25519 · HKDF → 2 AES keys</div>
                ) : (
                  <div className="ok">WebRTC direct · encrypted</div>
                )}
              </div>
            </Window>

            {/* 2. Relay node */}
            <Card
              pad="small"
              gap={6}
              tone="surface"
              lift={clamped === 0}
              className="sss-relay"
              data-target="relay"
              data-active={clamped === 0 || undefined}
            >
              <div className="sss-relay-head">
                <Icon name="globe" size={13} className="sss-relay-icon" />
                <span>Relay</span>
                <span className="sss-relay-dot" />
              </div>
              <div className="sss-relay-status">
                <States
                  align="start"
                  value={`s${clamped}` as "s0" | "s1" | "s2" | "s3"}
                  states={{
                    s0: compact ? "Room ready" : "Room r_8f2a ready",
                    s1: compact ? "Room id only" : "Sees room id only",
                    s2: compact ? "Ciphertext only" : "Forwards handshake",
                    s3: compact ? "WS standby" : "Fallback standby",
                  }}
                />
              </div>
            </Card>

            {/* 3. Browser / Web IDE */}
            <Window
              url={
                clamped === 3 ? (
                  <>
                    browcode.app/<span className="sss-url-accent">ide</span>
                  </>
                ) : (
                  <>
                    browcode.app/connect
                    <span className={`sss-frag${clamped >= 1 ? " is-local" : ""}`}>#7fK2q9vA</span>
                  </>
                )
              }
              urlShape="pill"
              receded={clamped === 0}
              className="sss-browser"
              data-target="browser"
            >
              <div className="sss-browser-body">
                {/* Step 0: Waiting */}
                <div className="sss-pane" data-on={clamped === 0 || undefined}>
                  <div className="sss-wait">
                    <BrowcodeMark size={22} />
                    <div className="sss-wait-label">Open link to pair workspace</div>
                    <Bar w={168} h={7} tone={2} />
                    <Bar w={112} h={7} tone={1} />
                  </div>
                </div>

                {/* Step 1: Fragment parsed locally */}
                <div className="sss-pane" data-on={clamped === 1 || undefined}>
                  <div className="sss-card-view">
                    <div className="sss-view-head">
                      <Icon name="lock" size={13} filled className="sss-view-icon" />
                      <span>Pairing secret stays local</span>
                    </div>
                    <div className="sss-url-split">
                      <span className="sss-url-path">/connect</span>
                      <span className="sss-url-secret">#7fK2q9vA</span>
                    </div>
                    <div className="sss-note-row">
                      <span>Never sent in HTTP request</span>
                      <Badge tone="accent">Local only</Badge>
                    </div>
                  </div>
                </div>

                {/* Step 2: Key agreement */}
                <div className="sss-pane" data-on={clamped === 2 || undefined}>
                  <div className="sss-card-view">
                    <div className="sss-view-head">
                      <Icon name="lock" size={13} filled className="sss-view-icon" />
                      <span>End-to-end keys derived</span>
                    </div>
                    <div className="sss-key-list">
                      <div className="sss-key-row">
                        <span className="sss-mono-label">X25519 + HMAC</span>
                        <Badge tone="success" icon={<Check on size={11} />}>
                          Verified
                        </Badge>
                      </div>
                      <div className="sss-key-row">
                        <span className="sss-mono-label">AES-256-GCM</span>
                        <span className="sss-mono-pill">tx / rx keys</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3: Live workspace */}
                <div className="sss-pane" data-on={clamped === 3 || undefined}>
                  <div className="sss-ide">
                    <div className="sss-ide-bar">
                      <BrowcodeMark size={14} />
                      <Bar w={44} h={6} tone={3} />
                      <span className="sss-ide-spacer" />
                      <Badge tone="success" dot>
                        Encrypted
                      </Badge>
                      <Badge tone="accent">WebRTC</Badge>
                    </div>
                    <div className="sss-ide-panes">
                      <aside className="sss-ide-tree">
                        <div className="sss-tree-item" data-selected>
                          <span className="sss-ts-badge">TS</span>
                          <span className="sss-tree-file">pair.ts</span>
                        </div>
                        {[58, 44, 64, 48].map((w, i) => (
                          <div key={i} className="sss-tree-item">
                            <Bar w={9} h={9} r={2} tone={2} />
                            <Bar w={w} h={6} tone={2} />
                          </div>
                        ))}
                      </aside>
                      <div className="sss-ide-editor">
                        <div className="sss-ide-tab">pair.ts</div>
                        <Code lines={CODE_PREVIEW} start={14} className="sss-ide-code" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Window>

            {/* Step 0 connector: Daemon -> Relay */}
            <Connector
              show={showConn && clamped === 0}
              from={
                compact
                  ? { x: daemon.x + daemon.width, y: daemon.y + 52 }
                  : { x: daemon.x + 76, y: daemon.y + daemon.height }
              }
              to={
                compact
                  ? { x: relay.x, y: daemon.y + 52 }
                  : { x: relay.x + 76, y: relay.y }
              }
              route="straight"
              dashed
              arrow
              label={compact ? undefined : "Room r_8f2a"}
            />

            {/* Step 1 connector: Daemon -> Browser URL bar */}
            <Connector
              show={showConn && clamped === 1}
              from={
                compact
                  ? { x: daemon.x + daemon.width * 0.5, y: daemon.y + daemon.height }
                  : { x: daemon.x + daemon.width, y: daemon.y + 84 }
              }
              to={
                compact
                  ? { x: daemon.x + daemon.width * 0.5, y: browser.y }
                  : { x: browser.x + 150, y: browser.y }
              }
              route={compact ? "straight" : "h"}
              arrow
              label="# stays local"
            />

            {/* Step 2 connectors: Nested non-crossing X25519 + HMAC/AES exchange */}
            <Connector
              show={showConn && clamped === 2}
              from={
                compact
                  ? { x: daemon.x + 62, y: daemon.y + daemon.height }
                  : { x: daemon.x + daemon.width, y: daemon.y + 60 }
              }
              to={
                compact
                  ? { x: daemon.x + 62, y: browser.y }
                  : { x: browser.x + 172, y: browser.y }
              }
              route={compact ? "straight" : "h"}
              arrow
              label="X25519"
            />
            <Connector
              show={showConn && clamped === 2}
              from={
                compact
                  ? { x: daemon.x + 146, y: browser.y }
                  : { x: browser.x + 92, y: browser.y }
              }
              to={
                compact
                  ? { x: daemon.x + 146, y: daemon.y + daemon.height }
                  : { x: daemon.x + daemon.width, y: daemon.y + 114 }
              }
              route={compact ? "straight" : "v"}
              dashed
              arrow
              label={compact ? "AES" : "HMAC · AES"}
            />

            {/* Step 3 connectors: Direct WebRTC primary + quiet WS fallback */}
            <Connector
              show={showConn && clamped === 3}
              from={directFrom}
              to={directTo}
              route={compact ? "straight" : "h"}
              dots="both"
              label={compact ? "WebRTC" : "WebRTC · AES-256"}
            />
            <Connector
              show={showConn && clamped === 3}
              className="sss-fallback-conn"
              from={
                compact
                  ? { x: relay.x + relay.width * 0.5, y: relay.y + relay.height }
                  : { x: daemon.x + 76, y: daemon.y + daemon.height }
              }
              to={
                compact
                  ? { x: relay.x + relay.width * 0.5, y: browser.y }
                  : { x: relay.x + 76, y: relay.y }
              }
              route="straight"
              dashed
              dots="none"
              label={compact ? "WS" : "WS fallback"}
            />
            {showConn && clamped === 3 ? (
              <svg className="sss-packet-svg" aria-hidden="true">
                <circle r="3" className="sss-packet-dot" style={{ offsetPath: `path('${packetPath}')` }} />
                <circle
                  r="3"
                  className="sss-packet-dot"
                  style={{ offsetPath: `path('${packetPath}')`, animationDelay: "1.2s" }}
                />
              </svg>
            ) : null}
          </>
        );
      }}
    </Stage>
  );
}
