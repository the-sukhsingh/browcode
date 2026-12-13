import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Construction drawings for the landing page, drawn with the Plotter grammar
 * (https://plotter.pasqualevitiello.com/grammar): solid outlines for things that exist, dotted
 * guides for construction, dashes for movement or a path that is only a fallback, hatching for one
 * bounded region, dimensions for a measured span. The marks are styled by `.plot` in `index.css`.
 */

function Plot({
  viewBox,
  label,
  className,
  children,
}: {
  viewBox: string;
  label: string;
  className?: string;
  children: (hatch: string) => React.ReactNode;
}) {
  const hatch = `hatch-${useId().replace(/:/g, "")}`;
  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={label}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("plot h-auto w-full text-foreground", className)}
    >
      <defs>
        <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" strokeWidth="1" />
        </pattern>
      </defs>
      {children(hatch)}
    </svg>
  );
}

/** A dot that travels along `d`, to show data moving. It stays still when motion is reduced. */
function Packet({ d, delay = 0, duration = 3.2 }: { d: string; delay?: number; duration?: number }) {
  return (
    <circle
      r="3"
      cx="0"
      cy="0"
      className="packet"
      style={
        {
          "--p": `path('${d}')`,
          animationDelay: `${delay}s`,
          animationDuration: `${duration}s`,
        } as React.CSSProperties
      }
    />
  );
}

/** A dimension: a line with end ticks and a label that breaks the line. */
function Dimension({ x1, x2, y, label, tick = 5 }: { x1: number; x2: number; y: number; label: string; tick?: number }) {
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <line x1={x1} y1={y - tick} x2={x1} y2={y + tick} />
      <line x1={x2} y1={y - tick} x2={x2} y2={y + tick} />
      <rect
        x={(x1 + x2) / 2 - (label.length * 6.1 + 12) / 2}
        y={y - 7}
        width={label.length * 6.1 + 12}
        height="14"
        className="fill-bg"
        stroke="none"
      />
      <text x={(x1 + x2) / 2} y={y + 3.5} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

/** Fig. 01: the three parties and the two ways a message can travel between the ends. */
export function TopologyPlot({ className }: { className?: string }) {
  const direct = "M230 150 C 330 56, 430 56, 530 150";
  return (
    <Plot viewBox="0 0 760 330" label="Daemon and browser linked directly over WebRTC, with a relay as fallback" className={className}>
      {(hatch) => (
        <>
          <text x="30" y="28" className="mute">FIG. 01 — TOPOLOGY</text>
          <line x1="10" y1="170" x2="750" y2="170" className="center" />

          {/* Daemon */}
          <rect x="30" y="100" width="200" height="140" rx="6" className="fill-bg" />
          <path d="M50 124h24l6 7h34v34H50z" />
          <path d="M50 138h70" className="mute" />
          <line x1="50" y1="190" x2="212" y2="190" className="guide" />
          <text x="50" y="213">$ npx browcode ./app</text>
          <text x="30" y="88" className="mute">YOUR MACHINE OR VM</text>
          <text x="30" y="258" className="strong">daemon</text>

          {/* Relay */}
          <rect x="330" y="140" width="100" height="60" rx="4" className="fill-bg" />
          <rect x="330" y="140" width="100" height="60" rx="4" fill={`url(#${hatch})`} stroke="none" className="hatch" />
          <text x="380" y="174" textAnchor="middle" className="knock">relay</text>
          <text x="380" y="222" textAnchor="middle" className="mute">sees ciphertext only</text>

          {/* Browser */}
          <rect x="530" y="100" width="200" height="140" rx="6" className="fill-bg" />
          <line x1="530" y1="126" x2="730" y2="126" />
          <circle cx="544" cy="113" r="2.5" />
          <circle cx="554" cy="113" r="2.5" />
          <circle cx="564" cy="113" r="2.5" />
          <rect x="580" y="106" width="136" height="14" rx="3" className="mute" />
          <line x1="580" y1="126" x2="580" y2="240" />
          <path d="M546 146h20M546 160h14M546 174h22M546 188h12" className="mute" />
          <path d="M596 146h60M596 160h96M596 174h42" className="mute" />
          <path d="M596 188h78" className="accent" />
          <path d="M596 202h110M596 216h54" className="mute" />
          <text x="530" y="88" className="mute">ANY BROWSER</text>
          <text x="530" y="258" className="strong">web IDE</text>

          {/* Paths */}
          <path d={direct} className="accent flow" />
          <text x="380" y="66" textAnchor="middle" className="accent-text knock">WebRTC data channel · tried first</text>
          <path d="M230 170H330M430 170H530" className="fallback" />
          <text x="380" y="244" textAnchor="middle" className="mute">WebSocket frames · fallback</text>
          <Packet d={direct} />
          <Packet d={direct} delay={1.6} />

          {/* Overall dimension */}
          <line x1="30" y1="240" x2="30" y2="296" className="guide" />
          <line x1="730" y1="240" x2="730" y2="296" className="guide" />
          <Dimension x1={30} x2={730} y={292} label="AES-256-GCM, keys known only to these two ends" />
        </>
      )}
    </Plot>
  );
}

/** Step 1: the daemon starts in a folder and prints how to pair. */
export function StartPlot({ className }: { className?: string }) {
  return (
    <Plot viewBox="0 0 360 200" label="A terminal running the browcode command and printing a pairing link and QR code" className={className}>
      {(hatch) => (
        <>
          <rect x="16" y="24" width="228" height="140" rx="5" className="fill-bg" />
          <line x1="16" y1="46" x2="244" y2="46" />
          <circle cx="29" cy="35" r="2.5" />
          <circle cx="39" cy="35" r="2.5" />
          <circle cx="49" cy="35" r="2.5" />
          <text x="28" y="68">$ npx browcode ./project</text>
          <text x="28" y="90" className="mute">room</text>
          <text x="68" y="90">a41f…c9</text>
          <text x="28" y="108" className="mute">link</text>
          <text x="68" y="108">/connect#…</text>
          <text x="28" y="126" className="mute">code</text>
          <text x="68" y="126">7K2-QX9-41F</text>
          <path d="M28 146h8" className="accent" />
          <rect x="268" y="52" width="76" height="76" rx="3" className="fill-bg" />
          <rect x="276" y="60" width="18" height="18" />
          <rect x="318" y="60" width="18" height="18" />
          <rect x="276" y="102" width="18" height="18" />
          <rect x="281" y="65" width="8" height="8" fill="currentColor" stroke="none" />
          <rect x="323" y="65" width="8" height="8" fill="currentColor" stroke="none" />
          <rect x="281" y="107" width="8" height="8" fill="currentColor" stroke="none" />
          <rect x="300" y="86" width="36" height="34" fill={`url(#${hatch})`} stroke="none" className="hatch" />
          <path d="M244 90H268" className="accent" />
          <text x="306" y="150" textAnchor="middle" className="mute">QR</text>
          <line x1="16" y1="164" x2="16" y2="184" className="guide" />
          <line x1="344" y1="164" x2="344" y2="184" className="guide" />
          <Dimension x1={16} x2={344} y={180} label="one folder, one room" />
        </>
      )}
    </Plot>
  );
}

/** Step 2: the pairing secret sits after the # and so never reaches a server. */
export function FragmentPlot({ className }: { className?: string }) {
  return (
    <Plot viewBox="0 0 360 200" label="A URL where the part after the hash is marked as never leaving the browser" className={className}>
      {(hatch) => (
        <>
          <rect x="16" y="40" width="328" height="34" rx="6" className="fill-bg" />
          <rect x="168" y="48" width="63" height="18" fill={`url(#${hatch})`} stroke="none" className="hatch accent-hatch" />
          <text x="30" y="61" className="url">
            <tspan>browcode.app/connect</tspan>
            <tspan className="accent-text">#7fK2q9</tspan>
          </text>
          <line x1="30" y1="74" x2="30" y2="96" className="guide" />
          <line x1="168" y1="74" x2="168" y2="96" className="guide" />
          <line x1="231" y1="74" x2="231" y2="96" className="guide" />
          <Dimension x1={30} x2={168} y={96} label="GET /connect" />
          <path d="M231 96H168" className="accent" />
          <line x1="168" y1="90" x2="168" y2="102" className="accent" />
          <line x1="231" y1="90" x2="231" y2="102" className="accent" />
          <text x="99" y="130" textAnchor="middle">sent to the server</text>
          <path d="M199 100V150" className="accent" />
          <text x="199" y="166" textAnchor="middle" className="accent-text">stays in the browser</text>
          <text x="199" y="182" textAnchor="middle" className="mute">the pairing secret</text>
        </>
      )}
    </Plot>
  );
}

/** Step 3: key exchange, proof of the pairing secret, and the keys derived from both. */
export function HandshakePlot({ className }: { className?: string }) {
  return (
    <Plot viewBox="0 0 360 200" label="Browser and daemon exchange public keys and both derive the same session keys" className={className}>
      {() => (
        <>
          <circle cx="62" cy="86" r="34" className="fill-bg" />
          <circle cx="298" cy="86" r="34" className="fill-bg" />
          <text x="62" y="89" textAnchor="middle" className="strong">browser</text>
          <text x="298" y="89" textAnchor="middle" className="strong">daemon</text>
          <path d="M62 52 Q180 -6 298 52" className="fallback" />
          <text x="180" y="22" textAnchor="middle" className="knock">HMAC of the pairing secret</text>
          <path d="M98 76H256" />
          <path d="M250 71l7 5-7 5" />
          <path d="M262 98H104" />
          <path d="M110 93l-7 5 7 5" />
          <text x="180" y="70" textAnchor="middle" className="mute">X25519 public key</text>
          <text x="180" y="116" textAnchor="middle" className="mute">X25519 public key</text>
          <path d="M62 120 L180 158 L298 120" className="guide" />
          <path d="M180 146l12 12-12 12-12-12z" className="accent fill-bg" />
          <text x="180" y="192" textAnchor="middle" className="accent-text">HKDF → one AES-256-GCM key per direction</text>
        </>
      )}
    </Plot>
  );
}

/** Step 4: one direct route, one relayed route, and the encrypted frame both carry. */
export function ChannelPlot({ className }: { className?: string }) {
  const direct = "M84 84H276";
  const relayed = "M84 138 H146 M214 138 H276";
  return (
    <Plot viewBox="0 0 360 200" label="Encrypted frames travel on a direct WebRTC channel, or through the relay if that fails" className={className}>
      {(hatch) => (
        <>
          <rect x="16" y="52" width="68" height="108" rx="5" className="fill-bg" />
          <rect x="276" y="52" width="68" height="108" rx="5" className="fill-bg" />
          <text x="50" y="110" textAnchor="middle" className="strong">daemon</text>
          <text x="310" y="110" textAnchor="middle" className="strong">browser</text>

          <path d={direct} className="accent flow" />
          <text x="180" y="72" textAnchor="middle" className="accent-text knock">WebRTC data channel</text>
          <Packet d={direct} duration={2.4} />
          <Packet d={direct} duration={2.4} delay={1.2} />

          <path d={relayed} className="fallback" />
          <rect x="146" y="124" width="68" height="28" rx="3" className="fill-bg" />
          <rect x="146" y="124" width="68" height="28" rx="3" fill={`url(#${hatch})`} stroke="none" className="hatch" />
          <text x="180" y="142" textAnchor="middle" className="knock">relay</text>
          <text x="180" y="170" textAnchor="middle" className="mute">WebSocket · if WebRTC fails</text>

          <text x="180" y="30" textAnchor="middle" className="mute">frame = AES-256-GCM, nonce = direction + sequence</text>
          <path d="M180 34V46" className="guide" />
        </>
      )}
    </Plot>
  );
}

const SPOKES = [
  { id: "fs", angle: -90, accent: false },
  { id: "git", angle: -18, accent: false },
  { id: "pty", angle: 54, accent: false },
  { id: "agent", angle: 126, accent: true },
  { id: "session", angle: 198, accent: false },
] as const;

/** Fig. 02: the daemon on a pitch circle, with the five RPC groups it serves as spokes. */
export function DaemonHubPlot({ className }: { className?: string }) {
  const cx = 210;
  const cy = 170;
  const r = 112;
  return (
    <Plot viewBox="0 0 420 340" label="The daemon at the centre with five groups of calls: fs, git, pty, agent and session" className={className}>
      {() => (
        <>
          <text x="16" y="24" className="mute">FIG. 02 — DAEMON</text>
          <line x1="8" y1={cy} x2="412" y2={cy} className="center" />
          <line x1={cx} y1="36" x2={cx} y2="324" className="center" />
          <circle cx={cx} cy={cy} r={r} className="guide" />
          {SPOKES.map((s) => {
            const a = (s.angle * Math.PI) / 180;
            const x = cx + r * Math.cos(a);
            const y = cy + r * Math.sin(a);
            return (
              <g key={s.id}>
                <line x1={cx} y1={cy} x2={x} y2={y} className={s.accent ? "accent" : undefined} />
                <rect x={x - 34} y={y - 14} width="68" height="28" rx="5" className={cn("fill-bg", s.accent && "accent")} />
                <text x={x} y={y + 3.5} textAnchor="middle" className={s.accent ? "accent-text" : "strong"}>
                  {s.id}.*
                </text>
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r="36" className="fill-bg" />
          <text x={cx} y={cy + 3.5} textAnchor="middle" className="strong">daemon</text>
          <text x="404" y="332" textAnchor="end" className="mute">JSON-RPC · events</text>
        </>
      )}
    </Plot>
  );
}
