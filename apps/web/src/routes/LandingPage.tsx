import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, CheckIcon, CircleIcon, CopyIcon, ListIcon, LockIcon, MinusIcon, RadioButtonIcon } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { AgentLogo } from "@/components/agent/agent-logo";
import { BrowcodeMark, BrowcodeWordmark } from "@/components/BrowcodeLogo";
import { CipherField } from "@/components/landing/cipher-field";
import { DitherField } from "@/components/landing/dither-field";
import { HANDSHAKE_SOURCE } from "@/components/landing/landing-source";
import { PairFilm } from "@/components/landing/pair-film";
import { SessionStepsStage } from "@/components/landing/session-steps-stage";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { isMac } from "@/lib/shortcuts";
import { getDefaultRelayUrl, loadReconnectSession } from "@/lib/session-storage";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const NAV = [
  { id: "inside", label: "Workspace" },
  { id: "how", label: "How It Works" },
  { id: "security", label: "Security" },
  { id: "agents", label: "Agents" },
] as const;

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
  { name: "Files", text: "Read, write, rename and watch. Saves land on the daemon's disk." },
  { name: "Git", text: "Status, diffs, staging and commits, run by the git on that machine." },
  { name: "Terminals", text: "Real shells through node-pty, streamed into the page." },
  { name: "Agent", text: "OpenCode chats, models and sign-ins, and its questions to you." },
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

      // The one authored moment: the headline sets word by word, then the film rises into place.
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from("#hero .split-w", { yPercent: 100, duration: 1.05, stagger: 0.06 })
        .from("#hero [data-intro]", { y: 16, opacity: 0, duration: 0.8, stagger: 0.07 }, "-=0.75")
        .from("#film", { y: 48, opacity: 0, duration: 1.2, clearProps: "transform" }, "-=0.6");

      gsap.utils.toArray<HTMLElement>("[data-split-heading]").forEach((h) => {
        gsap.from(h.querySelectorAll(".split-w"), {
          yPercent: 100,
          duration: 0.8,
          ease: "expo.out",
          stagger: 0.04,
          scrollTrigger: { trigger: h, start: "top 88%", once: true },
        });
      });

      // The real capture leans back and settles as it comes up, then stays put.
      gsap.fromTo(
        "#capture",
        { scale: 0.92, rotateX: 10, yPercent: 4 },
        {
          scale: 1,
          rotateX: 0,
          yPercent: 0,
          ease: "none",
          scrollTrigger: { trigger: "#capture", start: "top bottom", end: "top 35%", scrub: true },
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
          <div className="relative mx-auto flex h-14 max-w-[1200px] items-center gap-6 border-x border-line px-5 md:px-10">
            <Cross className="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />
            <Cross className="right-0 bottom-0 translate-x-1/2 translate-y-1/2" />
            <Link
              to="/"
              className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <BrowcodeMark size={24} />
              <BrowcodeWordmark className="text-[17px]" />
            </Link>
            <nav className="ml-2 hidden items-center md:flex" aria-label="Sections">
              {NAV.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => scrollToId(n.id)}
                  className="btn-tactile rounded-lg px-3 py-1.5 text-sm text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-snappy)] hover:bg-foreground/[0.04] hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {n.label}
                </button>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-1.5">
              <ThemeToggle className="size-9 rounded-lg hover:bg-foreground/[0.04]" />
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="icon" aria-label="Sections" className="btn-tactile md:hidden" />}
                >
                  <ListIcon className="size-5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-44">
                  {NAV.map((n) => (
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
          {/* Hero: the claim, then the product doing it */}
          <section id="hero" className="relative overflow-hidden border-b border-line">
            <div className="px-5 pt-16 md:px-10 md:pt-24">
              <h1 className="max-w-[14ch] font-wordmark text-[clamp(2.85rem,6.8vw,5.25rem)] leading-[0.94] font-semibold tracking-[-0.035em] text-balance">
                <SplitWords text="Your machine, in any browser." />
              </h1>
              <p data-intro className="mt-5 max-w-[48ch] text-[16px] leading-[1.6] text-muted-foreground md:text-[17px]">
                Serve your local files, git, terminals and coding agent to any browser over an end-to-end encrypted
                link.
              </p>
              <div data-intro className="mt-8 flex flex-wrap items-center gap-3">
                <div className="w-full sm:w-auto sm:max-w-[680px]">
                  <CommandBar command={command} />
                </div>
                <Button
                  render={<Link to="/pair" />}
                  nativeButton={false}
                  variant="ghost"
                  className="btn-tactile h-12 rounded-[14px] bg-linear-to-b from-[#2c2c30] to-[#18181b] ps-5 pe-4 text-sm text-white ring-0 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.16),0_1px_2px_0_rgb(0_0_0/0.14)] hover:from-[#343439] hover:to-[#222226] dark:from-[#2c2c30] dark:to-[#202024] dark:text-foreground dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.12),0_2px_6px_0_rgb(0_0_0/0.35)] dark:hover:from-[#333338] dark:hover:to-[#252529]"
                >
                  <span>{openLabel}</span>
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="size-4 text-white/75 transition-[transform,color] duration-150 ease-[var(--ease-out-snappy)] group-hover/button:translate-x-0.5 group-hover/button:text-white dark:text-muted-foreground dark:group-hover/button:text-foreground"
                  />
                </Button>
              </div>
            </div>
            <div id="film" className="relative mt-12 md:mt-16">
              <PairFilm />
            </div>
          </section>

          {/* The workspace, as a real capture */}
          <SectionHead id="inside" heading="The whole workspace, none of it copied">
            The browser holds no copy of the repository. Every click is a call to the daemon, and every change on disk
            comes back as an event, so the page always shows the real folder.
          </SectionHead>
          <div className="overflow-hidden border-b border-line px-4 pt-10 md:px-10 md:pt-14 [perspective:1800px]">
            <figure id="capture" className="landing-fade-foot origin-bottom will-change-transform">
              <div className="overflow-hidden rounded-t-2xl border border-transparent bg-card shadow-[var(--shadow-border)]">
                <img
                  src="/landing/ide-editor.jpg"
                  width={2880}
                  height={1800}
                  alt="The Browcode IDE in a browser: a file tree, handshake.ts open in the editor, a terminal running git log, and the OpenCode agent panel."
                  className="block h-auto w-full rounded-t-2xl outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                  decoding="async"
                  loading="lazy"
                />
              </div>
              <figcaption className="sr-only">Browcode editing its own repository over a live peer-to-peer session.</figcaption>
            </figure>
          </div>
          <dl className="relative grid border-b border-line sm:grid-cols-2 lg:grid-cols-4">
            <Cross className="top-0 left-0 -translate-x-1/2 -translate-y-1/2" />
            <Cross className="top-0 right-0 translate-x-1/2 -translate-y-1/2" />
            <Cross className="top-0 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 sm:block" />
            <Cross className="top-0 left-1/4 hidden -translate-x-1/2 -translate-y-1/2 lg:block" />
            <Cross className="top-0 left-3/4 hidden -translate-x-1/2 -translate-y-1/2 lg:block" />
            <Cross className="top-1/2 left-0 hidden -translate-x-1/2 -translate-y-1/2 sm:max-lg:block" />
            <Cross className="top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 sm:max-lg:block" />
            <Cross className="top-1/2 right-0 hidden translate-x-1/2 -translate-y-1/2 sm:max-lg:block" />
            <Cross className="bottom-0 left-1/2 hidden -translate-x-1/2 translate-y-1/2 sm:block" />
            <Cross className="bottom-0 left-1/4 hidden -translate-x-1/2 translate-y-1/2 lg:block" />
            <Cross className="bottom-0 left-3/4 hidden -translate-x-1/2 translate-y-1/2 lg:block" />
            {SERVES.map((s, i) => (
              <div
                key={s.name}
                className={cn(
                  "px-5 py-7 md:px-10 lg:px-7 lg:first:pl-10 lg:last:pr-10",
                  i > 0 && "max-sm:border-t max-sm:border-line",
                  i % 2 === 1 && "sm:border-l sm:border-line",
                  i >= 2 && "sm:max-lg:border-t sm:max-lg:border-line",
                  i === 2 && "lg:border-l lg:border-line",
                )}
              >
                <dt className="text-[15px] font-medium">{s.name}</dt>
                <dd className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{s.text}</dd>
              </div>
            ))}
          </dl>

          {/* How it works: one drawing, four states, driven by the steps beside it */}
          <SectionHead id="how" heading="Four moves from a folder to a session">
            There is no account and no server holding your code. A link carries a secret from the daemon to your
            browser, and everything after that is encrypted with keys only those two ends can derive.
          </SectionHead>
          <div className="relative grid border-b border-line lg:grid-cols-2">
            <Cross className="top-0 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block" />
            <Cross className="bottom-0 left-1/2 hidden -translate-x-1/2 translate-y-1/2 lg:block" />
            <div className="hidden border-r border-line lg:block">
              <div className="sticky top-14 px-10 py-10">
                <div className="overflow-hidden rounded-2xl border border-transparent bg-background shadow-[var(--shadow-border)]">
                  <SessionStepsStage step={step} />
                </div>
              </div>
            </div>
            <ol>
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  data-step-index={i}
                  className="relative flex flex-col justify-center border-b border-line px-5 py-10 last:border-b-0 md:px-10 md:py-12 lg:min-h-[52vh]"
                >
                  {i < STEPS.length - 1 ? (
                    <>
                      <Cross className="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />
                      <Cross className="right-0 bottom-0 translate-x-1/2 translate-y-1/2" />
                    </>
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "font-wordmark text-[56px] leading-none font-semibold tabular-nums transition-colors duration-200 ease-[var(--ease-out-snappy)]",
                      step === i ? "text-primary" : "text-foreground/15",
                    )}
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-[26px] leading-[1.2] font-medium tracking-[-0.02em] md:text-[30px]">{s.title}</h3>
                  <p className="mt-3 max-w-[50ch] text-base leading-[1.65] text-muted-foreground">{s.body}</p>
                  <div className="mx-auto mt-8 max-w-[520px] overflow-hidden rounded-2xl border border-transparent bg-background shadow-[var(--shadow-border)] lg:hidden">
                    <SessionStepsStage step={i} />
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Security: first what the relay sees, then who holds what */}
          <SectionHead id="security" heading="The middle sees nothing worth reading">
            The relay introduces the two ends and forwards their frames. It never holds a key, so it can tell that you
            are connected but not what you are doing.
          </SectionHead>
          <div className="relative isolate h-[480px] overflow-hidden border-b border-line bg-background md:h-[460px]">
            <Cross className="top-0 left-0 z-20 -translate-x-1/2 -translate-y-1/2" />
            <Cross className="top-0 right-0 z-20 translate-x-1/2 -translate-y-1/2" />
            <Cross className="bottom-0 left-0 z-20 -translate-x-1/2 translate-y-1/2" />
            <Cross className="right-0 bottom-0 z-20 translate-x-1/2 translate-y-1/2" />
            <CipherField source={HANDSHAKE_SOURCE} />
            <p className="sr-only">
              An interactive field of ciphertext glyphs. A soft patch of light follows the pointer — inside it, the
              glyphs become readable source code, the way the browser reads them with the session key. Outside the
              patch they stay unreadable, the way the relay sees them.
            </p>
            <div className="pointer-events-none absolute bottom-5 left-5 z-10 max-w-[min(440px,calc(100%-2.5rem))] rounded-2xl bg-background p-6 shadow-[var(--shadow-border)] md:bottom-10 md:left-10 md:p-7">
              <h3 className="font-wordmark text-[clamp(1.625rem,3vw,2.25rem)] leading-[1.08] font-semibold tracking-[-0.025em]">
                This is all the relay ever gets.
              </h3>
              <p className="mt-3 max-w-[42ch] text-[15px] leading-relaxed text-muted-foreground">
                <span className="pointer-fine:hidden">The bright patch is what your browser reads with the session key.</span>
                <span className="hidden pointer-fine:inline">
                  Move your pointer over the field to read it the way your browser does, with the session key.
                </span>
              </p>
              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-[12.5px] leading-none text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="font-mono text-foreground/45">
                    aGVsbG8=
                  </span>
                  Relay sees ciphertext
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="font-mono font-medium text-primary">
                    generateKeyPair
                  </span>
                  Browser reads plaintext
                </li>
              </ul>
            </div>
          </div>
          <div className="relative border-b border-line">
            <Cross className="top-0 left-0 -translate-x-1/2 -translate-y-1/2" />
            <Cross className="top-0 right-0 translate-x-1/2 -translate-y-1/2" />
            <Cross className="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />
            <Cross className="right-0 bottom-0 translate-x-1/2 translate-y-1/2" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-[15px]">
              <caption className="sr-only">What the relay, the browser and the daemon can see</caption>
              <thead>
                <tr className="border-b border-line bg-sunken/50">
                  <th scope="col" className="px-5 py-3 text-[13px] font-medium text-muted-foreground md:pl-10 md:pr-6">
                    What
                  </th>
                  {["Relay", "Browser", "Daemon"].map((h, i) => (
                    <th
                      key={h}
                      scope="col"
                      className={cn(
                        "w-[22%] border-l border-line px-5 py-3 text-[13px] font-medium md:px-6",
                        i === 2 && "md:pr-10",
                      )}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TRUST.map((row) => (
                  <tr key={row.what} className="border-b border-line last:border-b-0">
                    <th scope="row" className="px-5 py-3.5 font-normal md:pl-10 md:pr-6">
                      {row.what}
                    </th>
                    <TrustCell value={row.relay} />
                    <TrustCell value={row.browser} />
                    <TrustCell value={row.daemon} isLast />
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
          <p className="flex items-start gap-3 border-b border-line bg-sunken/35 px-5 py-5 text-sm leading-relaxed text-muted-foreground md:px-10">
            <LockIcon className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
            The daemon has the same rights as the user who started it, and so do the terminals and agents it opens.
            Treat a pairing link like an SSH login, and use a VM or container for code you do not trust.
          </p>

          {/* Agents */}
          <SectionHead id="agents" heading="An agent that works where the code is">
            OpenCode runs on the daemon host, so it reads the files you edit and runs commands in the same shell. You
            pick models and sign in from the page, even on a machine with no browser of its own.
          </SectionHead>
          <div className="relative grid border-b border-line lg:grid-cols-2">
            <Cross className="top-0 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block" />
            <Cross className="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />
            <Cross className="bottom-0 left-1/2 hidden -translate-x-1/2 translate-y-1/2 lg:block" />
            <Cross className="right-0 bottom-0 translate-x-1/2 translate-y-1/2" />
            <div className="relative flex items-center justify-center border-b border-line bg-sunken/55 px-5 py-12 md:px-10 lg:border-r lg:border-b-0 dark:bg-white/[0.02]">
              <Cross className="bottom-0 left-0 -translate-x-1/2 translate-y-1/2 lg:hidden" />
              <Cross className="right-0 bottom-0 translate-x-1/2 translate-y-1/2 lg:hidden" />
              <AskCard />
            </div>
            <div className="flex flex-col">
              <ul className="flex flex-col divide-y divide-line">
                <Feature title="Any Model OpenCode Supports">
                  Connect a provider with an API key or an OAuth sign-in from the Models tab.
                </Feature>
                <Feature title="Sign-In That Works on a VM" showCross>
                  Device-code and terminal sign-ins run on the daemon host and stream into the page, with no localhost
                  redirect to forward.
                </Feature>
                <Feature title="Asks Instead of Guessing" showCross>
                  The <Code>ask_user</Code> tool lets the agent stop for one choice, several, a yes or no, or free text.
                </Feature>
                <Feature title="Keys Stay on the Host" showCross>
                  Saved keys are written on the daemon&apos;s disk, never in the browser or the relay.
                </Feature>
              </ul>
              <div className="relative mt-auto flex items-center gap-3 border-t border-line px-5 py-4 text-sm text-muted-foreground md:px-10">
                <Cross className="top-0 left-0 -translate-x-1/2 -translate-y-1/2" />
                <Cross className="top-0 right-0 translate-x-1/2 -translate-y-1/2" />
                Also runs over ACP
                {(["kiro", "gemini", "claude", "codex"] as const).map((id) => (
                  <AgentLogo key={id} id={id} className="size-[18px]" />
                ))}
              </div>
            </div>
          </div>

          {/* Close: the one colour field on the page */}
          <section id="start" className="relative overflow-hidden bg-primary text-primary-foreground">
            <DitherField />
            <div className="relative px-5 py-20 md:px-10 md:py-28">
              <h2 data-split-heading className="max-w-[12ch] font-wordmark text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.95] font-semibold tracking-[-0.035em]">
                <SplitWords text="Open your machine." />
              </h2>
              <ol className="mt-12 grid max-w-[880px] gap-8 text-[15px] leading-relaxed text-white/85 md:grid-cols-3">
                <li>
                  <span className="font-mono text-xs font-medium tracking-wider text-white/65">01</span>
                  <p className="mt-2">Run the daemon in your project folder on any machine with Node 20+.</p>
                </li>
                <li>
                  <span className="font-mono text-xs font-medium tracking-wider text-white/65">02</span>
                  <p className="mt-2">Open the link it prints, or paste the pairing code on the connect page.</p>
                </li>
                <li>
                  <span className="font-mono text-xs font-medium tracking-wider text-white/65">03</span>
                  <p className="mt-2">
                    Press{" "}
                    <KbdGroup className="align-baseline">
                      <Kbd className="border-white/30 bg-white/12 text-white shadow-[0_1px_0_0_rgb(255_255_255/0.25)]">{isMac ? "⌘" : "Ctrl"}</Kbd>
                      <Kbd className="border-white/30 bg-white/12 text-white shadow-[0_1px_0_0_rgb(255_255_255/0.25)]">P</Kbd>
                    </KbdGroup>{" "}
                    to open a file, or ask the agent.
                  </p>
                </li>
              </ol>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <div className="w-full sm:w-auto sm:max-w-[680px]">
                  <CommandBar command={command} tone="onColor" />
                </div>
                <Button
                  render={<Link to="/pair" />}
                  nativeButton={false}
                  variant="secondary"
                  className="btn-tactile h-12 rounded-[14px] border border-transparent ps-5 pe-4 text-sm ring-0 shadow-[0_0_0_1px_oklch(0_0_0/0.08),0_20px_40px_-20px_rgb(0_0_0/0.45)]"
                >
                  <span>{openLabel}</span>
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground transition-transform duration-150 ease-[var(--ease-out-snappy)] group-hover/button:translate-x-0.5"
                  />
                </Button>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-line">
          <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-8 gap-y-3 border-x border-line px-5 py-6 text-sm text-muted-foreground md:px-10">
            <Cross className="top-0 left-0 -translate-x-1/2 -translate-y-1/2" />
            <Cross className="top-0 right-0 translate-x-1/2 -translate-y-1/2" />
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

/** A section head: heading on the left, lede on the right, between the column rails. */
function SectionHead({ id, heading, children }: { id: string; heading: string; children: React.ReactNode }) {
  return (
    <section
      id={id}
      className="relative grid gap-x-12 gap-y-5 border-b border-line px-5 pt-20 pb-12 md:px-10 md:pt-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end"
    >
      <Cross className="top-0 left-0 -translate-x-1/2 -translate-y-1/2" />
      <Cross className="top-0 right-0 translate-x-1/2 -translate-y-1/2" />
      <Cross className="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />
      <Cross className="right-0 bottom-0 translate-x-1/2 translate-y-1/2" />
      <h2 data-split-heading className="max-w-[18ch] font-wordmark text-[clamp(2.1rem,4.6vw,3.6rem)] leading-[1] font-semibold tracking-[-0.03em] text-balance">
        <SplitWords text={heading} />
      </h2>
      <p className="max-w-[46ch] text-base leading-[1.65] text-muted-foreground lg:pb-1.5">{children}</p>
    </section>
  );
}

/** The concave 4-point intersection mark in accent color where horizontal and vertical grid lines meet. */
function Cross({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 17 17"
      aria-hidden="true"
      className={cn("pointer-events-none absolute z-10 size-[17px] text-primary", className)}
    >
      <path d="M8.5 1v15M1 8.5h15" stroke="currentColor" strokeWidth="1.25" />
      <path d="M8.5 3.5Q8.5 8.5 13.5 8.5Q8.5 8.5 8.5 13.5Q8.5 8.5 3.5 8.5Q8.5 8.5 8.5 3.5Z" fill="currentColor" />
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

function TrustCell({ value, isLast = false }: { value: Cell; isLast?: boolean }) {
  return (
    <td className={cn("border-l border-line px-5 py-3.5 md:px-6", isLast && "md:pr-10")}>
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

function Feature({ title, showCross = false, children }: { title: string; showCross?: boolean; children: React.ReactNode }) {
  return (
    <li className="relative px-5 py-5 md:px-10">
      {showCross ? (
        <>
          <Cross className="top-0 left-0 -translate-x-1/2 -translate-y-1/2" />
          <Cross className="top-0 right-0 translate-x-1/2 -translate-y-1/2" />
        </>
      ) : null}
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
    <figure className="w-full max-w-[400px]">
      <div className="rounded-2xl border border-transparent bg-card p-6 shadow-[var(--shadow-border),0_20px_40px_-24px_rgb(0_0_0/0.18)]">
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
              className="btn-tactile flex items-center gap-2.5 rounded-lg ps-2.5 pe-3 py-2.5 text-left text-sm ring-1 ring-line outline-none transition-[background-color,color,box-shadow,transform] duration-150 ease-[var(--ease-out-snappy)] hover:bg-foreground/[0.03] focus-visible:ring-2 focus-visible:ring-primary aria-checked:bg-primary/[0.06] aria-checked:ring-primary/60"
            >
              {picked === i ? (
                <RadioButtonIcon weight="fill" className="size-4 shrink-0 text-primary" />
              ) : (
                <CircleIcon className="size-4 shrink-0 text-muted-foreground" />
              )}
              {o}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" type="button" className="btn-tactile">
            Skip
          </Button>
          <Button variant="default" size="sm" type="button" className="btn-tactile">
            Send Answer
          </Button>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-[13px] text-muted-foreground">Pick one: the list is live, nothing is sent.</figcaption>
    </figure>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-[5px] bg-foreground/[0.05] px-1.5 py-0.5 font-mono text-[0.88em] text-foreground">{children}</code>
  );
}

/** The command, set like an input with its one action, as the page's primary control. */
function CommandBar({ command, tone = "plain" }: { command: string; tone?: "plain" | "onColor" }) {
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
    <div
      className={cn(
        "flex items-center gap-3 rounded-[14px] border border-transparent bg-card p-1.5 pl-4 text-left text-foreground transition-shadow duration-150 ease-[var(--ease-out-snappy)]",
        tone === "plain"
          ? "shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]"
          : "shadow-[0_0_0_1px_oklch(0_0_0/0.08),0_20px_40px_-20px_rgb(0_0_0/0.45)]",
      )}
    >
      <span aria-hidden="true" className="font-mono text-sm text-muted-foreground/75 select-none">
        $
      </span>
      <code className="min-w-0 flex-1 overflow-x-auto scrollbar-hide whitespace-nowrap font-mono text-[13px] tracking-[-0.01em]">{command}</code>
      <Button type="button" variant="default" onClick={() => void copy()} className="btn-tactile shrink-0 max-sm:size-9 max-sm:px-0">
        <span data-icon="inline-start" className="relative grid size-4 place-items-center">
          <CopyIcon
            aria-hidden="true"
            className={cn(
              "col-start-1 row-start-1 size-4 transition-[opacity,transform,filter] duration-150 ease-[var(--ease-out-snappy)] motion-reduce:scale-100 motion-reduce:blur-none",
              copied ? "scale-92 opacity-0 blur-[2px]" : "scale-100 opacity-100 blur-0",
            )}
          />
          <CheckIcon
            aria-hidden="true"
            className={cn(
              "col-start-1 row-start-1 size-4 transition-[opacity,transform,filter] duration-150 ease-[var(--ease-out-snappy)] motion-reduce:scale-100 motion-reduce:blur-none",
              copied ? "scale-100 opacity-100 blur-0" : "scale-92 opacity-0 blur-[2px]",
            )}
          />
        </span>
        <span className="max-sm:sr-only sm:inline-grid text-center">
          <span className="invisible col-start-1 row-start-1 select-none" aria-hidden="true">
            Copied
          </span>
          <span
            className={cn(
              "col-start-1 row-start-1 transition-[opacity,filter] duration-150 ease-[var(--ease-out-snappy)] motion-reduce:blur-none",
              copied ? "opacity-0 blur-[2px]" : "opacity-100 blur-0",
            )}
          >
            Copy
          </span>
          <span
            className={cn(
              "col-start-1 row-start-1 transition-[opacity,filter] duration-150 ease-[var(--ease-out-snappy)] motion-reduce:blur-none",
              copied ? "opacity-100 blur-0" : "opacity-0 blur-[2px]",
            )}
          >
            Copied
          </span>
        </span>
      </Button>
    </div>
  );
}
