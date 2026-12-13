import { Link } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  CheckIcon,
  CircleIcon,
  CopyIcon,
  ListIcon,
  LockIcon,
  MinusIcon,
  RadioButtonIcon,
} from "@phosphor-icons/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { AgentLogo } from "@/components/agent/agent-logo";
import { BrowcodeMark, BrowcodeWordmark } from "@/components/BrowcodeLogo";
import { CipherField } from "@/components/landing/cipher-field";
import { HANDSHAKE_SOURCE } from "@/components/landing/landing-source";
import { ChannelDiagram } from "@/components/landing/plots";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Kbd } from "@/components/ui/kbd";
import { isMac } from "@/lib/shortcuts";
import { getDefaultRelayUrl, loadReconnectSession } from "@/lib/session-storage";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const SECTIONS = [
  { id: "inside", label: "What You Get" },
  { id: "how", label: "How It Works" },
  { id: "security", label: "Security" },
  { id: "agents", label: "Agents" },
  { id: "start", label: "Get Started" },
] as const;

const FACTS = [
  { k: "Key exchange", v: "X25519 + HMAC" },
  { k: "Encryption", v: "AES-256-GCM" },
  { k: "Transport", v: "WebRTC, relay fallback" },
  { k: "Reconnect", v: "12 h token" },
];

const STEPS = [
  {
    title: "Start the daemon in your folder",
    body: (
      <>
        Run <Code>npx browcode ./project</Code> on the machine that has the code: your laptop, a desktop at home, or
        a VM you reach over SSH. It registers a room on the relay and prints a link, a short code and a QR code.
      </>
    ),
  },
  {
    title: "Open the link anywhere",
    body: (
      <>
        The pairing secret sits after the <Code>#</Code>. Browsers never send that part of a URL to a server, so the
        relay and whoever hosts this page never see it. Only the room id travels in the request.
      </>
    ),
  },
  {
    title: "Both ends agree on keys",
    body: (
      <>
        Browser and daemon swap X25519 public keys and prove they hold the same pairing secret with an HMAC. HKDF
        then derives one AES-256-GCM key per direction, so a frame can never be bounced back at its sender.
      </>
    ),
  },
  {
    title: "Frames take the shortest road",
    body: (
      <>
        Browcode opens a direct WebRTC data channel when the network allows it, and falls back to the relay&apos;s
        WebSocket when it does not. The frames are encrypted either way. A reload reconnects with a token that lasts
        12 hours by default.
      </>
    ),
  },
];

const SERVES = [
  { name: "fs.*", text: "Read, write, rename and watch files. Saves land on the daemon's disk." },
  { name: "git.*", text: "Status, diffs, staging and commits, run by the git on that machine." },
  { name: "pty.*", text: "Real shells through node-pty, streamed to a terminal in the page." },
  { name: "agent.*", text: "Agent chats, models and sign-ins, and the agent's questions to you." },
];

type Cell = boolean | string;
const TRUST: { what: string; relay: Cell; browser: Cell; daemon: Cell }[] = [
  { what: "Pairing secret", relay: false, browser: true, daemon: true },
  { what: "Session keys", relay: false, browser: "While connected", daemon: true },
  { what: "Your files", relay: false, browser: "What you open", daemon: true },
  { what: "Terminal output and prompts", relay: false, browser: true, daemon: true },
  { what: "API keys you save", relay: false, browser: false, daemon: "On its own disk" },
  { what: "Room id, frame size and timing", relay: true, browser: true, daemon: true },
];

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function LandingPage() {
  const savedSession = loadReconnectSession();
  const command = `npx browcode ./project --relay ${getDefaultRelayUrl()}`;
  const openLabel = savedSession ? `Resume ${savedSession.workspaceName}` : "Open Workspace";

  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [step, setStep] = useState(0);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -57 });
    else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  };

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;

    ScrollTrigger.defaults({ scroller });
    const reduce = prefersReducedMotion();

    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    if (!reduce) {
      lenis = new Lenis({ wrapper: scroller, content, lerp: 0.12, smoothWheel: true });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      // Steps drive the diagram. This runs with reduced motion too: it is state, not animation.
      gsap.utils.toArray<HTMLElement>("[data-step-index]").forEach((el) => {
        const i = Number(el.dataset.stepIndex);
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: (self) => self.isActive && setStep(i),
        });
      });

      if (reduce) return;

      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from("#hero .split-w", { yPercent: 100, duration: 1, stagger: 0.05 })
        .from("#hero [data-intro]", { y: 14, opacity: 0, duration: 0.8, stagger: 0.07 }, "-=0.7");

      gsap.utils.toArray<HTMLElement>("[data-split-heading]").forEach((h) => {
        gsap.from(h.querySelectorAll(".split-w"), {
          yPercent: 100,
          duration: 0.8,
          ease: "expo.out",
          stagger: 0.04,
          scrollTrigger: { trigger: h, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
        gsap.from(el, {
          y: 20,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      // The one scrubbed moment: the product shot settles as it comes up the page.
      gsap.fromTo(
        "#product-shot",
        { scale: 0.94, yPercent: 4 },
        {
          scale: 1,
          yPercent: 0,
          ease: "none",
          scrollTrigger: { trigger: "#product-shot", start: "top bottom", end: "top 30%", scrub: true },
        },
      );
    }, content);

    const refresh = () => ScrollTrigger.refresh();
    void document.fonts?.ready.then(refresh);
    const images = Array.from(content.querySelectorAll("img"));
    images.forEach((img) => img.addEventListener("load", refresh));

    return () => {
      images.forEach((img) => img.removeEventListener("load", refresh));
      ctx.revert();
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisRef.current = null;
      ScrollTrigger.defaults({ scroller: window });
    };
  }, []);

  return (
    <div ref={scrollerRef} className="landing h-full overflow-y-auto bg-background text-foreground">
      <div ref={contentRef}>
        <header className="sticky top-0 z-30 border-b border-line bg-background/85 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-6 border-x border-line px-4 md:px-6">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <BrowcodeMark size={24} />
              <BrowcodeWordmark className="text-[17px]" />
            </Link>
            <nav className="ml-2 hidden items-center md:flex" aria-label="Sections">
              {SECTIONS.slice(0, 4).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => scrollToId(n.id)}
                  className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground outline-none transition-colors duration-200 hover:bg-foreground/[0.04] hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {n.label}
                </button>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-1.5">
              <ThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="icon" aria-label="Sections" className="md:hidden" />}
                >
                  <ListIcon className="size-5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-44">
                  {SECTIONS.map((n) => (
                    <DropdownMenuItem key={n.id} onClick={() => scrollToId(n.id)}>
                      {n.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button render={<Link to="/pair" />} nativeButton={false} variant="secondary" className="btn-tactile max-sm:hidden">
                {openLabel}
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1200px] border-x border-line">
          {/* Hero: the field is what the relay sees; the lens is what you see. */}
          <section id="hero" className="relative isolate overflow-hidden">
            <CipherField source={HANDSHAKE_SOURCE} className="landing-field-mask" />
            <div className="relative flex min-h-[min(760px,calc(100svh-56px))] flex-col items-center justify-center px-5 pt-20 pb-16 text-center md:px-10">
              <p data-intro className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-[13px] text-muted-foreground ring-1 ring-line">
                <LockIcon className="size-3.5 text-primary" aria-hidden="true" />
                End-to-end encrypted, browser to machine
              </p>
              <h1 className="mt-6 max-w-[14ch] text-[clamp(2.75rem,6.4vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.035em] text-balance">
                <SplitWords text="Open your machine in any browser" />
              </h1>
              <p data-intro className="mt-6 max-w-[52ch] text-[17px] leading-[1.6] text-muted-foreground">
                Browcode runs a small daemon next to your code and gives any browser its files, git, terminals and a
                coding agent. Everything between the two ends sees only ciphertext, like the field around this text.
              </p>
              <div data-intro className="mt-9 w-full max-w-[600px]">
                <CommandBar command={command} />
              </div>
              <div data-intro className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
                <Link
                  to="/pair"
                  className="group inline-flex items-center gap-1.5 rounded-md text-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Already running? {openLabel}
                  <ArrowRightIcon className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <span className="hidden text-muted-foreground pointer-fine:inline">Move the pointer over the field to read it.</span>
              </div>
            </div>
            <dl className="relative grid grid-cols-2 border-t border-line bg-background/80 backdrop-blur-sm md:grid-cols-4">
              {FACTS.map((f, i) => (
                <div
                  key={f.k}
                  className={cn(
                    "px-5 py-4 md:px-6",
                    i % 2 === 1 && "border-l border-line",
                    i >= 2 && "max-md:border-t max-md:border-line",
                    i === 2 && "md:border-l md:border-line",
                    i === 3 && "md:border-l",
                  )}
                >
                  <dt className="font-mono text-xs text-muted-foreground uppercase">{f.k}</dt>
                  <dd className="mt-1 text-[15px] font-medium">{f.v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* What you get */}
          <Section id="inside" index={1} heading="Your project never leaves its machine">
            The browser holds no copy of the repository. Every click is a call to the daemon, and every change on disk
            comes back as an event, so the page always shows the real folder.
          </Section>
          <div className="landing-dots border-b border-line px-4 py-10 md:px-10 md:py-14">
            <figure id="product-shot" className="origin-top will-change-transform">
              <div className="overflow-hidden rounded-2xl bg-card shadow-[0_24px_48px_-24px_rgb(0_0_0/0.18)] ring-1 ring-line">
                <img
                  src="/landing/ide-editor.jpg"
                  width={2880}
                  height={1800}
                  alt="The Browcode IDE in a browser: a file tree, handshake.ts open in the editor, a terminal running git log, and the OpenCode agent panel."
                  className="block h-auto w-full"
                  decoding="async"
                />
              </div>
              <figcaption className="mt-3 text-center text-[13px] text-muted-foreground">
                Browcode editing its own repository, captured from a live peer-to-peer session.
              </figcaption>
            </figure>
          </div>
          <dl className="grid border-b border-line sm:grid-cols-2 lg:grid-cols-4">
            {SERVES.map((s, i) => (
              <div
                key={s.name}
                data-rise
                className={cn(
                  "px-5 py-7 md:px-6",
                  i > 0 && "max-sm:border-t max-sm:border-line",
                  i % 2 === 1 && "sm:border-l sm:border-line",
                  i >= 2 && "sm:max-lg:border-t sm:max-lg:border-line",
                  i === 2 && "lg:border-l lg:border-line",
                )}
              >
                <dt className="font-mono text-sm font-medium text-primary">{s.name}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{s.text}</dd>
              </div>
            ))}
          </dl>

          {/* How it works: one drawing, four states, driven by the steps beside it */}
          <Section id="how" index={2} heading="From a folder to a session in four moves">
            There is no account and no server holding your code. A link carries a secret from the daemon to your
            browser, and everything after that is encrypted with keys only those two ends can derive.
          </Section>
          <div className="grid border-b border-line lg:grid-cols-2">
            <div className="landing-dots hidden border-r border-line lg:block">
              <div className="sticky top-14 px-10 py-10">
                <div className="rounded-xl bg-background p-3 ring-1 ring-line md:p-6">
                  <ChannelDiagram step={step} />
                </div>
              </div>
            </div>
            <ol>
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  data-step-index={i}
                  className="flex flex-col justify-center border-b border-line px-5 py-12 last:border-b-0 md:px-10 lg:min-h-[64vh]"
                >
                  <span
                    className={cn(
                      "font-mono text-xs tabular-nums transition-colors duration-200",
                      step === i ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    [ {String(i + 1).padStart(2, "0")} / 04 ]
                  </span>
                  <h3
                    className={cn(
                      "mt-3 text-[26px] leading-[1.2] font-medium tracking-[-0.02em] transition-opacity duration-200 md:text-[32px]",
                      step === i ? "opacity-100" : "opacity-40",
                    )}
                  >
                    {s.title}
                  </h3>
                  <p className="mt-4 max-w-[50ch] text-base leading-[1.65] text-muted-foreground">{s.body}</p>
                  <div className="landing-dots mt-8 rounded-xl p-3 ring-1 ring-line lg:hidden">
                    <div className="rounded-lg bg-background p-2 ring-1 ring-line">
                      <ChannelDiagram step={i} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Security */}
          <Section id="security" index={3} heading="The middle sees nothing worth reading">
            The relay introduces the two ends and forwards their frames. It never holds a key, so it can tell that you
            are connected but not what you are doing.
          </Section>
          <div data-rise className="overflow-x-auto border-b border-line">
            <table className="w-full min-w-[600px] border-collapse text-left text-[15px]">
              <caption className="sr-only">What the relay, the browser and the daemon can see</caption>
              <thead>
                <tr className="border-b border-line bg-sunken/60">
                  <th scope="col" className="px-5 py-3 font-mono text-xs font-normal text-muted-foreground uppercase md:px-6">
                    Data
                  </th>
                  {["Relay", "Browser", "Daemon"].map((h) => (
                    <th key={h} scope="col" className="w-[22%] border-l border-line px-5 py-3 text-sm font-medium md:px-6">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TRUST.map((row) => (
                  <tr key={row.what} className="border-b border-line last:border-b-0">
                    <th scope="row" className="px-5 py-4 font-normal md:px-6">
                      {row.what}
                    </th>
                    <TrustCell value={row.relay} />
                    <TrustCell value={row.browser} />
                    <TrustCell value={row.daemon} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="flex items-start gap-3 border-b border-line px-5 py-5 text-sm leading-relaxed text-muted-foreground md:px-6">
            <LockIcon className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
            The daemon has the same rights as the user who started it, and so do the terminals and agents it opens.
            Treat a pairing link like an SSH login, and use a VM or container for code you do not trust.
          </p>

          {/* Agents */}
          <Section id="agents" index={4} heading="An agent that works where the code is">
            OpenCode runs on the daemon host, so it reads the files you edit and runs commands in the same shell. You
            pick models and sign in from the page, even on a machine with no browser of its own.
          </Section>
          <div className="grid border-b border-line lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <figure data-rise className="landing-dots border-b border-line px-4 py-10 md:px-10 lg:border-r lg:border-b-0">
              <div className="overflow-hidden rounded-xl bg-card ring-1 ring-line">
                <img
                  src="/landing/agent-chat.jpg"
                  width={1176}
                  height={1120}
                  loading="lazy"
                  decoding="async"
                  alt="The Browcode agent chat: a question about why Gemini CLI shows as ready, and the agent's answer with a list of steps and a code block."
                  className="block h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-center text-[13px] text-muted-foreground">
                The chat panel with a sample conversation from the built-in playground.
              </figcaption>
            </figure>
            <div className="flex flex-col">
              <div className="border-b border-line px-5 py-8 md:px-8">
                <AskCard />
              </div>
              <ul className="flex flex-col divide-y divide-line">
                <Feature title="Any Model OpenCode Supports">
                  Connect a provider with an API key or an OAuth sign-in from the Models tab.
                </Feature>
                <Feature title="Sign-In That Works on a VM">
                  Device-code and terminal sign-ins run on the daemon host and stream into the page.
                </Feature>
                <Feature title="Keys Stay on the Host">
                  Saved keys are written on the daemon&apos;s disk, never in the browser or the relay.
                </Feature>
              </ul>
              <div className="mt-auto flex items-center gap-3 border-t border-line px-5 py-4 text-muted-foreground md:px-8">
                <span className="font-mono text-xs uppercase">Also over ACP</span>
                {(["kiro", "gemini", "claude", "codex"] as const).map((id) => (
                  <AgentLogo key={id} id={id} className="size-[18px]" />
                ))}
              </div>
            </div>
          </div>

          {/* Get started */}
          <Section id="start" index={5} heading="One command, then a link">
            Any machine with Node 20 or newer can host a workspace. Git is optional and only needed for the git panel.
          </Section>
          <ol className="grid border-b border-line md:grid-cols-3">
            {[
              <>Run the daemon in your project folder.</>,
              <>Open the link it prints, or paste the code on the pairing page.</>,
              <>
                Press <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd> <Kbd>P</Kbd> to open a file, or ask the agent.
              </>,
            ].map((body, i) => (
              <li
                key={i}
                data-rise
                className={cn("px-5 py-7 md:px-6", i > 0 && "max-md:border-t max-md:border-line md:border-l md:border-line")}
              >
                <span className="font-mono text-xs text-muted-foreground">[ {String(i + 1).padStart(2, "0")} ]</span>
                <p className="mt-2 text-[15px] leading-relaxed">{body}</p>
              </li>
            ))}
          </ol>
          <section className="relative isolate overflow-hidden">
            <CipherField source={HANDSHAKE_SOURCE} className="landing-field-mask" />
            <div className="relative flex flex-col items-center px-5 py-20 text-center md:py-24">
              <div className="w-full max-w-[600px]">
                <CommandBar command={command} />
              </div>
              <Button
                render={<Link to="/pair" />}
                nativeButton={false}
                variant="secondary"
                size="lg"
                className="btn-tactile mt-5"
              >
                {openLabel}
                <ArrowRightIcon className="size-4" />
              </Button>
            </div>
          </section>
        </main>

        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-8 gap-y-3 border-x border-line px-5 py-6 text-sm text-muted-foreground md:px-6">
            <span className="flex items-center gap-2 text-foreground">
              <BrowcodeMark size={20} />
              <BrowcodeWordmark className="text-base" />
            </span>
            <span>The relay only sees ciphertext.</span>
            <Link
              to="/pair"
              className="ml-auto rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-primary"
            >
              Pair a Workspace
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

/** A section head: index tag, heading and lede, centred between the column rails. */
function Section({ id, index, heading, children }: { id: string; index: number; heading: string; children: React.ReactNode }) {
  const label = SECTIONS[index - 1]?.label ?? "";
  return (
    <section id={id} className="relative border-b border-line px-5 pt-20 pb-14 text-center md:px-10 md:pt-24">
      <Cross className="-top-[5px] -left-[5px]" />
      <Cross className="-top-[5px] -right-[5px]" />
      <p className="font-mono text-xs text-muted-foreground uppercase">
        <span className="text-primary">[ {String(index + 1).padStart(2, "0")} / 06 ]</span>
        <span className="mx-2">·</span>
        {label}
      </p>
      <h2 data-split-heading className="mx-auto mt-5 max-w-[18ch] text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.08] font-medium tracking-[-0.03em] text-balance">
        <SplitWords text={heading} />
      </h2>
      <p data-rise className="mx-auto mt-5 max-w-[60ch] text-base leading-[1.65] text-muted-foreground">
        {children}
      </p>
    </section>
  );
}

/** The small plus mark where a section rule meets the column rails. */
function Cross({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 9 9" aria-hidden="true" className={cn("absolute size-[9px] text-border-strong", className)}>
      <path d="M4.5 0v9M0 4.5h9" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Splits a heading into masked words for the reveal; screen readers get the sentence once. */
function SplitWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="split-m">
              <span className="split-w">{w}</span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </>
  );
}

function TrustCell({ value }: { value: Cell }) {
  return (
    <td className="border-l border-line px-5 py-4 md:px-6">
      {value === false ? (
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <MinusIcon className="size-4" aria-hidden="true" />
          Never
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5">
          <CheckIcon className="size-4 text-primary" aria-hidden="true" />
          {value === true ? "Yes" : value}
        </span>
      )}
    </td>
  );
}

function Feature({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li className="px-5 py-5 md:px-8">
      <h3 className="text-[15px] font-medium">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </li>
  );
}

/** The agent's question card, with the same controls as the chat. The list responds; nothing is sent. */
function AskCard() {
  const options = ["Vitest", "Jest", "Node test runner"];
  const [picked, setPicked] = useState(0);
  return (
    <figure className="flex flex-col gap-3">
      <div className="rounded-xl bg-card p-5 ring-1 ring-line">
        <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <AgentLogo id="opencode" className="size-4" />
          OpenCode is asking
        </div>
        <p className="mt-3 text-[15px] font-medium">Which test runner should I set up?</p>
        <div role="radiogroup" aria-label="Test runner" className="mt-4 flex flex-col gap-1.5">
          {options.map((o, i) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={picked === i}
              onClick={() => setPicked(i)}
              className="btn-tactile flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm ring-1 ring-line outline-none transition-colors duration-200 hover:bg-foreground/[0.03] focus-visible:ring-2 focus-visible:ring-primary aria-checked:bg-primary/[0.06] aria-checked:ring-primary/60"
            >
              {picked === i ? (
                <RadioButtonIcon weight="fill" className="size-4 text-primary" />
              ) : (
                <CircleIcon className="size-4 text-muted-foreground" />
              )}
              {o}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" type="button">
            Skip
          </Button>
          <Button variant="default" size="sm" type="button" className="btn-tactile">
            Send Answer
          </Button>
        </div>
      </div>
      <figcaption className="text-[13px] leading-relaxed text-muted-foreground">
        The <Code>ask_user</Code> tool lets the agent stop and ask: one choice, several, yes or no, or free text.
      </figcaption>
    </figure>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-[5px] bg-foreground/[0.05] px-1.5 py-0.5 font-mono text-[0.88em] text-foreground">{children}</code>
  );
}

/** The command, set like an input with its one action, as the page's primary control. */
function CommandBar({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be unavailable on insecure origins; the command stays selectable.
    }
  };
  return (
    <div className="flex items-center gap-3 rounded-xl bg-card p-1.5 pl-4 text-left shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)] ring-1 ring-line">
      <span aria-hidden="true" className="font-mono text-sm text-muted-foreground select-none">
        $
      </span>
      <code className="min-w-0 flex-1 truncate font-mono text-[13.5px]">{command}</code>
      <Button type="button" variant="default" onClick={() => void copy()} className="btn-tactile shrink-0">
        {copied ? <CheckIcon /> : <CopyIcon />}
        <span className="max-sm:sr-only">{copied ? "Copied" : "Copy Command"}</span>
      </Button>
    </div>
  );
}
