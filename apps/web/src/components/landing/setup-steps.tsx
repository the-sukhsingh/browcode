import { Check, Copy, FolderGit2, Lock, QrCode, Sparkles, Terminal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BrowcodeMark } from "@/components/BrowcodeLogo";
import { useReducedMotion } from "./stageshow/kit/reduced-motion";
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
    icon: Sparkles,
  },
] as const;

const spring = { type: "spring", stiffness: 360, damping: 28 } as const;

function BootCard({ beat }: { beat: number }) {
  const step = Math.min(3, beat);
  const items = [
    { label: "Run command", meta: "npx browcode ." },
    { label: "E2EE keys", meta: "X25519" },
    { label: "Relay room", meta: "7K2-QX9" },
  ];

  return (
    <div className="hw-card-inner hw-boot">
      <div className="hw-boot-head">
        <div className="hw-boot-brand">
          <BrowcodeMark size={24} />
          <div>
            <div className="hw-label-strong">Local daemon</div>
            <div className="hw-label-muted">~/storefront</div>
          </div>
        </div>
        <span className="hw-pill" data-tone={step >= 3 ? "ok" : "neutral"}>
          {step >= 3 ? "Ready" : "Starting"}
        </span>
      </div>

      <div className="hw-segments" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div className="hw-seg" key={i}>
            <motion.div
              className="hw-seg-fill"
              initial={false}
              animate={{ scaleX: step > i ? 1 : 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        ))}
      </div>

      <div className="hw-checklist">
        {items.map((item, i) => {
          const done = step > i;
          return (
            <div className="hw-check-row" key={item.label}>
              <span className="hw-check-dot" data-done={done}>
                {done ? (
                  <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={spring}>
                    <Check size={11} strokeWidth={3} />
                  </motion.span>
                ) : (
                  <span className="hw-spinner" />
                )}
              </span>
              <span className="hw-check-label" data-done={done}>
                {item.label}
              </span>
              <motion.span
                className="hw-check-meta"
                animate={{ opacity: done ? 1 : 0.45 }}
                transition={{ duration: 0.2 }}
              >
                {item.meta}
              </motion.span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const pairModes = [
  { id: "Link", code: "7K2-QX9-41F", transport: "WebRTC · 12ms", host: "browcode.app/pair" },
  { id: "QR", code: "QR · Mobile", transport: "Relay · E2EE", host: "Scan in terminal" },
  { id: "Token", code: "12h session", transport: "Auto-reconnect", host: "Saved locally" },
] as const;

function PairCard({ beat }: { beat: number }) {
  const modeIndex = beat % pairModes.length;
  const mode = pairModes[modeIndex] ?? pairModes[0];

  return (
    <div className="hw-card-inner hw-pair">
      <div className="hw-tabs">
        {pairModes.map((m, i) => (
          <span className="hw-tab" key={m.id} data-active={i === modeIndex}>
            {i === modeIndex && (
              <motion.span
                layoutId="hw-pair-tab"
                className="hw-tab-bg"
                transition={spring}
              />
            )}
            <span className="hw-tab-text">{m.id}</span>
          </span>
        ))}
      </div>

      <div className="hw-pair-rows">
        <div className="hw-kv">
          <span className="hw-label-muted">Pairing</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={mode.code}
              className="hw-mono"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              {mode.code} <Copy size={11} />
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="hw-kv">
          <span className="hw-label-muted">Security</span>
          <span className="hw-label-strong">
            <Lock size={11} /> End-to-end
          </span>
        </div>
      </div>

      <div className="hw-pair-foot">
        <div className="hw-kv">
          <span className="hw-label-muted">Session</span>
          <span className="hw-pill" data-tone="ok">
            <Check size={11} /> Connected
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={mode.transport}
            className="hw-big-stat"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.22 }}
          >
            {mode.transport}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function WorkCard({ beat }: { beat: number }) {
  const stage = beat % 4;
  const progress = stage === 0 ? 0.28 : stage === 1 ? 0.65 : 1;
  const labels = ["Editing cart.ts", "Running tests", "12 tests passed", "Synced to disk"];
  const title = labels[stage];

  return (
    <div className="hw-card-inner hw-work">
      <div className="hw-work-bar" />
      <div className="hw-work-body">
        <div className="hw-work-head">
          <span className="hw-work-repo">
            <FolderGit2 size={14} /> storefront
          </span>
          <span className="hw-pill" data-tone={stage >= 2 ? "ok" : "accent"}>
            {stage >= 2 ? "✓ Synced" : "Active"}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={title}
            className="hw-big-stat hw-work-stat"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
          >
            {title}
          </motion.div>
        </AnimatePresence>

        <div className="hw-track" aria-hidden="true">
          <motion.div
            className="hw-track-fill"
            initial={false}
            animate={{ scaleX: progress }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.span
            className="hw-track-dot"
            style={{ left: `${progress * 100}%` }}
            layout
            transition={spring}
          />
        </div>

        <div className="hw-work-meta">
          <div>
            <span className="hw-skeleton hw-sk-lg" />
            <span className="hw-skeleton hw-sk-sm" />
          </div>
          <div className="hw-work-right">
            <span className="hw-label-muted">Latency</span>
            <span className="hw-label-strong">12ms</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SetupSteps() {
  const reduced = useReducedMotion();
  const [beat, setBeat] = useState(reduced ? 3 : 0);
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry?.isIntersecting ?? false),
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) {
      setBeat(3);
      return;
    }
    if (!visible) return;
    const id = window.setInterval(() => {
      if (!document.hidden) {
        setBeat((prev) => (prev + 1) % 5);
      }
    }, 1150);
    return () => window.clearInterval(id);
  }, [reduced, visible]);

  return (
    <div className="hw-grid" ref={rootRef}>
      {steps.map(({ id, title, body, icon: Icon }, index) => (
        <div className="hw-col" key={id}>
          <div className="hw-node-row">
            <span className="hw-node" data-active={!reduced && beat % 3 === index}>
              <Icon size={17} />
            </span>
            {index < steps.length - 1 && <span className="hw-connector" aria-hidden="true" />}
          </div>
          <h3 className="hw-title">{title}</h3>
          <p className="hw-body">{body}</p>
          <div className="hw-stage" aria-hidden="true">
            {id === "start" && <BootCard beat={beat} />}
            {id === "pair" && <PairCard beat={beat} />}
            {id === "work" && <WorkCard beat={beat} />}
          </div>
        </div>
      ))}
    </div>
  );
}
