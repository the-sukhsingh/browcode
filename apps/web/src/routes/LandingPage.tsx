import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, CheckIcon, CircleIcon, CopyIcon, LockIcon, RadioButtonIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { AgentLogo } from "@/components/agent/agent-logo";
import { BrowcodeMark, BrowcodeWordmark } from "@/components/BrowcodeLogo";
import {
  ChannelPlot,
  DaemonHubPlot,
  FragmentPlot,
  HandshakePlot,
  StartPlot,
  TopologyPlot,
} from "@/components/landing/plots";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { isMac } from "@/lib/shortcuts";
import { getDefaultRelayUrl, loadReconnectSession } from "@/lib/session-storage";

const NAV = [
  { id: "how", label: "How it works" },
  { id: "daemon", label: "The daemon" },
  { id: "security", label: "Security" },
  { id: "agents", label: "Agents" },
] as const;

function scrollToId(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

export function LandingPage() {
  const savedSession = loadReconnectSession();
  const command = `npx browcode ./project --relay ${getDefaultRelayUrl()}`;

  return (
    <div className="h-full overflow-y-auto bg-background text-foreground [scroll-padding-top:56px]">
      <header className="sticky top-0 z-20 border-b border-line bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1080px] items-center gap-6 px-6">
          <Link to="/" className="flex items-center gap-2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <BrowcodeMark size={24} />
            <BrowcodeWordmark className="text-[17px]" />
          </Link>
          <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Sections">
            {NAV.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => scrollToId(n.id)}
                className="rounded-md px-2.5 py-1 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
              >
                {n.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Button render={<Link to="/pair" />} nativeButton={false} variant="default" size="default" className="btn-tactile">
              {savedSession ? "Resume workspace" : "Open workspace"}
              <ArrowRightIcon className="size-3.5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] border-x border-line">
        {/* 01 Introduction */}
        <section className="relative overflow-hidden border-b border-line">
          <div className="landing-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative px-6 pt-16 pb-6 md:px-10 md:pt-24">
            <Eyebrow n="01" title="Introduction" className="landing-rise" />
            <h1 className="landing-rise mt-5 max-w-[16ch] font-wordmark text-[44px] leading-[1.02] font-semibold tracking-tight [animation-delay:60ms] md:text-[72px]">
              Your folder, in any browser.
            </h1>
            <p className="landing-rise mt-6 max-w-[56ch] text-lg leading-relaxed text-muted-foreground [animation-delay:120ms]">
              Browcode runs a small daemon beside your code, on your laptop or a VM you reach over SSH. The web IDE
              talks to it through an end-to-end encrypted channel, so you get files, git, terminals and a coding agent
              without exposing a port or copying the project anywhere.
            </p>
            <div className="landing-rise mt-8 flex flex-wrap items-center gap-3 [animation-delay:180ms]">
              <Button render={<Link to="/pair" />} nativeButton={false} variant="default" size="lg" className="btn-tactile">
                {savedSession ? `Resume ${savedSession.workspaceName}` : "Open workspace"}
                <ArrowRightIcon className="size-3.5" />
              </Button>
              <Button variant="outline" size="lg" className="btn-tactile" onClick={() => scrollToId("how")}>
                How it works
              </Button>
            </div>
            <div className="landing-rise mt-6 max-w-[620px] [animation-delay:240ms]">
              <CommandLine command={command} />
            </div>
          </div>
          <div className="relative px-4 pb-8 md:px-10 md:pb-12">
            <TopologyPlot />
          </div>
        </section>

        {/* 02 How it works */}
        <Section
          id="how"
          n="02"
          title="How it works"
          heading="Four steps from a folder to a session."
          lede="There is no account and no server holding your code. A pairing link carries a secret from the daemon to your browser, and everything after that is encrypted with keys only those two ends can derive."
        >
          <div className="grid border-t border-line md:grid-cols-2">
            <Step
              n="2.1"
              title="Start the daemon in a folder"
              plot={<StartPlot />}
              className="border-b border-line md:border-r"
            >
              Run <Code>npx browcode ./project</Code> where the code lives. The daemon registers a room on the relay and
              prints a pairing link, a short code and a QR code. It needs Node 20 or newer, and git if you want the git
              panel.
            </Step>
            <Step n="2.2" title="Open the link" plot={<FragmentPlot />} className="border-b border-line">
              The secret sits after the <Code>#</Code> in the link. Browsers never send that part to a server, so the
              relay and the host serving the page never see it. Only the room id travels in the request.
            </Step>
            <Step
              n="2.3"
              title="Agree on keys"
              plot={<HandshakePlot />}
              className="border-b border-line md:border-r md:border-b-0"
            >
              Both sides run an X25519 exchange and prove they hold the pairing secret with an HMAC. HKDF then derives
              a separate AES-256-GCM key for each direction, so a frame from one side can never be replayed back at it.
            </Step>
            <Step n="2.4" title="Talk over the best route" plot={<ChannelPlot />}>
              Browcode tries a direct WebRTC data channel first. If the network blocks it, the same encrypted frames go
              through the relay&apos;s WebSocket instead. Either way the relay only moves ciphertext. A reload does not
              need a new code: the browser keeps a reconnect token, valid for 12 hours by default.
            </Step>
          </div>
        </Section>

        {/* 03 Daemon */}
        <Section
          id="daemon"
          n="03"
          title="The daemon"
          heading="One process serves the whole workspace."
          lede="The browser holds no copy of your project. Each action is a call to the daemon, and each change on disk comes back as an event."
        >
          <div className="grid items-center gap-8 border-t border-line px-6 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:px-10">
            <DaemonHubPlot className="mx-auto max-w-[460px]" />
            <dl className="divide-y divide-line border-y border-line">
              <Rpc name="fs.*">Read, write, rename and watch files inside the workspace folder. Edits in the browser land on your disk.</Rpc>
              <Rpc name="git.*">Status, diffs, staging and commits, run by the git on the daemon host.</Rpc>
              <Rpc name="pty.*">Real shells through node-pty. Output streams to an xterm.js terminal in the page.</Rpc>
              <Rpc name="agent.*" accent>
                Coding-agent sessions, model and sign-in management, and questions the agent asks you.
              </Rpc>
              <Rpc name="session.*">Pairing, reconnecting and workspace details.</Rpc>
            </dl>
          </div>
        </Section>

        {/* 04 Security */}
        <Section
          id="security"
          n="04"
          title="Security"
          heading="Each party knows only what it needs."
          lede="The relay is a post office that cannot open the envelopes. The daemon is the one component with real access, so you decide where it runs."
        >
          <div className="grid border-t border-line md:grid-cols-3">
            <Trust
              who="Relay"
              note="Introduces the two ends and forwards frames."
              sees={["Room id", "When you connect", "Size and timing of frames"]}
              never={["The pairing secret", "Session keys", "Files, terminal output or prompts"]}
              hatched
              className="border-b border-line md:border-r md:border-b-0"
            />
            <Trust
              who="Browser"
              note="Your device, running the web IDE."
              sees={["Session keys while connected", "A reconnect token, 12 hours by default", "What the daemon sends it"]}
              never={["A copy of the whole project"]}
              className="border-b border-line md:border-r md:border-b-0"
            />
            <Trust
              who="Daemon"
              note="Runs on your machine or VM, as your user."
              sees={["The workspace folder", "Shells, git and agents it starts", "API keys you save, on its own disk"]}
              never={["Nothing is sent to a Browcode server"]}
            />
          </div>
          <p className="flex items-start gap-2 border-t border-line px-6 py-4 text-sm text-muted-foreground md:px-10">
            <LockIcon className="mt-0.5 size-4 shrink-0" />
            The daemon has the same permissions as the user that started it, and so do the agents and terminals it
            opens. Treat a pairing link like an SSH login, and run the daemon in a VM or container for code you do not
            trust.
          </p>
        </Section>

        {/* 05 Agents */}
        <Section
          id="agents"
          n="05"
          title="Agents"
          heading="A coding agent that works where your code is."
          lede="OpenCode is built in. Because the agent runs on the daemon host, it reads the same files you edit and uses the same shell. You manage models and sign-ins from the page."
        >
          <div className="grid gap-8 border-t border-line px-6 py-10 md:grid-cols-2 md:px-10">
            <ul className="flex flex-col gap-5">
              <Feature title="Models, from the site">
                Connect any provider OpenCode supports, with an API key or an OAuth sign-in, from the Models tab. No
                config files to edit over SSH.
              </Feature>
              <Feature title="Sign in on a machine with no browser">
                Device-code and terminal sign-ins run on the daemon host and stream into the page, so a headless VM can
                log in without a localhost redirect.
              </Feature>
              <Feature title="Asks when it needs to">
                The agent has an <Code>ask_user</Code> tool for single-select, multi-select, yes/no and free-text questions.
                You answer in the chat and it carries on.
              </Feature>
              <Feature title="Keys stay on the host">
                Keys you save are written on the daemon host, never in the browser and never to the relay.
              </Feature>
              <div className="flex items-center gap-3 pt-1 text-muted-foreground">
                <span className="text-xs">Other agents over ACP</span>
                {(["kiro", "gemini", "claude", "codex"] as const).map((id) => (
                  <AgentLogo key={id} id={id} className="size-4.5" />
                ))}
              </div>
            </ul>
            <AskCard />
          </div>
        </Section>

        {/* 06 Get started */}
        <section className="border-t border-line">
          <div className="landing-hatch px-6 py-16 md:px-10">
            <div className="max-w-[620px] rounded-xl bg-background p-6 ring-1 ring-line md:p-8">
              <Eyebrow n="06" title="Get started" />
              <h2 className="mt-4 font-wordmark text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
                Two commands and a link.
              </h2>
              <ol className="mt-6 flex flex-col gap-4 text-sm leading-relaxed text-muted-foreground">
                <li className="flex flex-col gap-2">
                  <span>
                    <b className="font-medium text-foreground">1.</b> In your project folder, on any machine:
                  </span>
                  <CommandLine command={command} />
                </li>
                <li>
                  <b className="font-medium text-foreground">2.</b> Open the link it prints, or paste the link or code
                  into the pairing page.
                </li>
                <li>
                  <b className="font-medium text-foreground">3.</b> Press <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd> <Kbd>P</Kbd> to jump to a file, or
                  start a chat with the agent.
                </li>
              </ol>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button render={<Link to="/pair" />} nativeButton={false} variant="default" size="lg" className="btn-tactile">
                  {savedSession ? "Resume workspace" : "Open workspace"}
                  <ArrowRightIcon className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-center gap-x-6 gap-y-2 px-6 py-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <BrowcodeMark size={18} />
            <BrowcodeWordmark className="text-sm text-foreground" />
          </span>
          <span>End-to-end encrypted. The relay only sees ciphertext.</span>
          <Link to="/pair" className="ml-auto rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-primary">
            Pair a workspace
          </Link>
        </div>
      </footer>
    </div>
  );
}

function Eyebrow({ n, title, className = "" }: { n: string; title: string; className?: string }) {
  return (
    <p className={`flex select-none items-center gap-2 font-mono text-xs tracking-wide text-muted-foreground uppercase ${className}`}>
      <span className="text-primary">{n}</span>
      <span aria-hidden="true" className="h-px w-6 bg-border-strong" />
      {title}
    </p>
  );
}

function Section({
  id,
  n,
  title,
  heading,
  lede,
  children,
}: {
  id: string;
  n: string;
  title: string;
  heading: string;
  lede: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-b border-line">
      <div className="px-6 pt-16 pb-10 md:px-10">
        <Eyebrow n={n} title={title} />
        <h2 className="mt-4 max-w-[22ch] font-wordmark text-3xl leading-[1.1] font-semibold tracking-tight md:text-5xl">
          {heading}
        </h2>
        <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-muted-foreground">{lede}</p>
      </div>
      {children}
    </section>
  );
}

function Step({
  n,
  title,
  plot,
  className = "",
  children,
}: {
  n: string;
  title: string;
  plot: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article className={`flex flex-col gap-5 p-6 md:p-8 ${className}`}>
      <div className="rounded-lg bg-card px-3 py-4 ring-1 ring-line">{plot}</div>
      <div>
        <p className="font-mono text-xs text-primary">{n}</p>
        <h3 className="mt-1 text-base font-semibold text-foreground">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </article>
  );
}

function Rpc({ name, accent = false, children }: { name: string; accent?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:gap-6">
      <dt className={`w-20 shrink-0 font-mono text-sm ${accent ? "text-primary" : "text-foreground"}`}>{name}</dt>
      <dd className="text-sm leading-relaxed text-muted-foreground">{children}</dd>
    </div>
  );
}

function Trust({
  who,
  note,
  sees,
  never,
  hatched = false,
  className = "",
}: {
  who: string;
  note: string;
  sees: string[];
  never: string[];
  hatched?: boolean;
  className?: string;
}) {
  return (
    <article className={`flex flex-col gap-4 p-6 md:p-8 ${className}`}>
      <div className={`h-1.5 w-full rounded-full ring-1 ring-line ${hatched ? "landing-hatch" : ""}`} aria-hidden="true" />
      <div>
        <h3 className="text-base font-semibold text-foreground">{who}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{note}</p>
      </div>
      <div>
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Has</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm text-foreground/90">
          {sees.map((s) => (
            <li key={s} className="flex gap-2">
              <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              {s}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Never</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm text-foreground/90">
          {never.map((s) => (
            <li key={s} className="flex gap-2">
              <span aria-hidden="true" className="mt-[9px] h-px w-3 shrink-0 bg-muted-foreground" />
              {s}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function Feature({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </li>
  );
}

/** A static picture of the agent's question card, styled with the same controls as the IDE. */
function AskCard() {
  const options = ["Vitest", "Jest", "Node test runner"];
  const [picked, setPicked] = useState(0);
  return (
    <figure className="flex flex-col gap-3">
      <div className="rounded-xl bg-card p-4 shadow-xs ring-1 ring-line">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <AgentLogo id="opencode" className="size-4" />
          OpenCode needs a decision
        </div>
        <p className="mt-3 text-sm font-medium text-foreground">Which test runner should I set up?</p>
        <div role="radiogroup" aria-label="Test runner" className="mt-3 flex flex-col gap-1.5">
          {options.map((o, i) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={picked === i}
              onClick={() => setPicked(i)}
              className="btn-tactile flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-foreground outline-none ring-1 ring-line hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary aria-checked:bg-muted aria-checked:ring-primary"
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
            Send
            <Kbd className="border-white/25 bg-white/15 text-white shadow-none">↵</Kbd>
          </Button>
        </div>
      </div>
      <figcaption className="text-xs leading-relaxed text-muted-foreground">
        The agent&apos;s question, as it appears in the chat. Try it: the list is live.
      </figcaption>
    </figure>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.9em] text-foreground">{children}</code>;
}

function CommandLine({ command }: { command: string }) {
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
    <div className="flex items-center gap-2 rounded-lg bg-muted/60 py-1.5 pr-1.5 pl-3 ring-1 ring-line">
      <span aria-hidden="true" className="font-mono text-xs text-primary select-none">
        $
      </span>
      <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-foreground/90">{command}</code>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        onClick={() => void copy()}
        aria-label={copied ? "Copied" : "Copy command"}
        className="shrink-0 text-muted-foreground hover:text-foreground"
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
    </div>
  );
}
