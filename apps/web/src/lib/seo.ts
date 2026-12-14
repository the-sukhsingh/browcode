import type { HtmlTagDescriptor } from "vite";

export const LANDING_URL = "https://browcode.sukhjitsingh.tech";
export const APP_URL = "https://app.browcode.sukhjitsingh.tech";
export const GITHUB_URL = "https://github.com/the-sukhsingh/browcode";

export const SEO_TITLE = "Browcode — Your local IDE, anywhere.";
export const SEO_DESCRIPTION =
  "Access your local files, integrated terminal, Git, and AI coding agents (OpenCode, Claude, Codex, Gemini, Kiro) from any browser. End-to-end encrypted; your code stays on your machine.";

export const LANDING_FAQS = [
  {
    q: "What do I need to get started?",
    a: "Install Node.js 20 or newer on the machine that holds your project. Run npx browcode . from your project folder to get a pairing link. Install Git there if you want to use the source control panel.",
  },
  {
    q: "Can I use Browcode from my phone?",
    a: "Yes. Scan the QR code in your terminal to open the workspace in your phone’s browser. Your phone needs to be able to reach the web app and relay. Nothing needs to be installed on the phone.",
  },
  {
    q: "Does my computer need to stay on?",
    a: "Yes. The machine running Browcode needs to stay awake and connected. If you want to close your laptop, you can run Browcode on a remote development machine instead.",
  },
  {
    q: "Do I have to pair again after a refresh?",
    a: "Your browser saves a reconnect token that lasts 12 hours by default. While the same session is running, you can reopen it in that browser. After the token expires, use the pairing link again.",
  },
  {
    q: "Where does my code live?",
    a: "Your project stays on the machine running Browcode. The browser requests files as you open them and saves edits back to that same folder.",
  },
  {
    q: "What can the relay see?",
    a: "The relay sees the room ID, frame sizes and timing. Your browser and daemon encrypt files, shell output and agent conversations end to end, even when a direct WebRTC connection is unavailable.",
  },
  {
    q: "Who can access my workspace?",
    a: "Keep your pairing link and code private. Anyone who pairs can use the files and terminal with the permissions of the account running Browcode.",
  },
  {
    q: "Where are agent credentials stored?",
    a: "API keys you save are written to disk on the machine running the daemon. The browser and relay do not store them.",
  },
] as const;

export const LANDING_STEPS = [
  {
    name: "Start in your project folder",
    text: "Run npx browcode . on your computer or VM to register an encrypted room and print a pairing URL and QR code.",
  },
  {
    name: "Pair your browser",
    text: "Open the pairing link from your terminal or scan the QR code on your phone. The pairing secret stays in the URL fragment and is never sent to the relay.",
  },
  {
    name: "Get to work",
    text: "Edit files in the Monaco editor, run builds and tests in the integrated terminal, commit with Git, and collaborate with AI coding agents from the same workspace.",
  },
] as const;

export function buildLandingJsonLd(): string {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${LANDING_URL}/#website`,
        name: "Browcode",
        url: `${LANDING_URL}/`,
        description: SEO_DESCRIPTION,
        inLanguage: "en-US",
        publisher: { "@id": `${LANDING_URL}/#author` },
      },
      {
        "@type": "Person",
        "@id": `${LANDING_URL}/#author`,
        name: "Sukhjit Singh",
        url: "https://github.com/the-sukhsingh",
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${LANDING_URL}/#software`,
        name: "Browcode",
        alternateName: "browcode",
        url: `${LANDING_URL}/`,
        applicationCategory: "DeveloperApplication",
        applicationSubCategory: "Browser IDE",
        operatingSystem: "macOS, Linux, Windows, Web Browser",
        softwareRequirements: "Node.js 20+",
        description: SEO_DESCRIPTION,
        screenshot: `${LANDING_URL}/landing/ide-editor.jpg`,
        image: `${LANDING_URL}/og-image.png`,
        installUrl: "https://www.npmjs.com/package/browcode",
        codeRepository: GITHUB_URL,
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        author: { "@id": `${LANDING_URL}/#author` },
        featureList: [
          "Monaco-based code editor writing directly to local disk",
          "AI coding agents including OpenCode, Claude, Codex, Gemini, and Kiro",
          "Integrated xterm.js terminal using your local shell and environment variables",
          "Git source control diff review, staging, and commits",
          "End-to-end encryption with X25519 key exchange, HKDF, and AES-256-GCM",
          "Direct WebRTC peer-to-peer data channels with encrypted WebSocket relay fallback",
          "QR code pairing for desktop and mobile browsers",
        ],
      },
      {
        "@type": "HowTo",
        "@id": `${LANDING_URL}/#howto`,
        name: "How to access your local IDE in any browser with Browcode",
        description:
          "Connect any browser to a local project folder in three steps using the Browcode CLI daemon.",
        totalTime: "PT1M",
        tool: [
          { "@type": "HowToTool", name: "Node.js 20+" },
          { "@type": "HowToTool", name: "Modern web browser" },
        ],
        step: LANDING_STEPS.map((step, index) => ({
          "@type": "HowToStep",
          position: index + 1,
          name: step.name,
          text: step.text,
          url: `${LANDING_URL}/#how`,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${LANDING_URL}/#faq`,
        mainEntity: LANDING_FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return JSON.stringify(graph);
}

export function getLandingHeadTags(): HtmlTagDescriptor[] {
  return [
    {
      tag: "meta",
      attrs: { name: "description", content: SEO_DESCRIPTION },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: {
        name: "keywords",
        content:
          "Browcode, browser IDE, local IDE, remote coding, WebRTC IDE, end-to-end encrypted IDE, OpenCode, AI coding agent, Monaco editor, xterm terminal, npx browcode",
      },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { name: "author", content: "Sukhjit Singh" },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      injectTo: "head",
    },
    {
      tag: "link",
      attrs: { rel: "canonical", href: `${LANDING_URL}/` },
      injectTo: "head",
    },
    {
      tag: "link",
      attrs: { rel: "sitemap", type: "application/xml", title: "Sitemap", href: "/sitemap.xml" },
      injectTo: "head",
    },
    {
      tag: "link",
      attrs: { rel: "alternate", type: "text/plain", title: "LLMs.txt", href: "/llms.txt" },
      injectTo: "head",
    },
    {
      tag: "link",
      attrs: { rel: "manifest", href: "/site.webmanifest" },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { name: "theme-color", content: "#fafafa", media: "(prefers-color-scheme: light)" },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { name: "theme-color", content: "#0a0a0a", media: "(prefers-color-scheme: dark)" },
      injectTo: "head",
    },
    // Open Graph
    { tag: "meta", attrs: { property: "og:type", content: "website" }, injectTo: "head" },
    { tag: "meta", attrs: { property: "og:site_name", content: "Browcode" }, injectTo: "head" },
    { tag: "meta", attrs: { property: "og:locale", content: "en_US" }, injectTo: "head" },
    { tag: "meta", attrs: { property: "og:title", content: SEO_TITLE }, injectTo: "head" },
    { tag: "meta", attrs: { property: "og:description", content: SEO_DESCRIPTION }, injectTo: "head" },
    { tag: "meta", attrs: { property: "og:url", content: `${LANDING_URL}/` }, injectTo: "head" },
    { tag: "meta", attrs: { property: "og:image", content: `${LANDING_URL}/og-image.png` }, injectTo: "head" },
    { tag: "meta", attrs: { property: "og:image:width", content: "1200" }, injectTo: "head" },
    { tag: "meta", attrs: { property: "og:image:height", content: "630" }, injectTo: "head" },
    {
      tag: "meta",
      attrs: {
        property: "og:image:alt",
        content: "Browcode — Your local IDE, anywhere. Browser IDE with Monaco editor, terminal, Git, and AI coding agents.",
      },
      injectTo: "head",
    },
    // Twitter Card
    { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" }, injectTo: "head" },
    { tag: "meta", attrs: { name: "twitter:title", content: SEO_TITLE }, injectTo: "head" },
    { tag: "meta", attrs: { name: "twitter:description", content: SEO_DESCRIPTION }, injectTo: "head" },
    { tag: "meta", attrs: { name: "twitter:image", content: `${LANDING_URL}/og-image.png` }, injectTo: "head" },
    {
      tag: "meta",
      attrs: {
        name: "twitter:image:alt",
        content: "Browcode — Your local IDE, anywhere.",
      },
      injectTo: "head",
    },
    // JSON-LD Structured Data
    {
      tag: "script",
      attrs: { type: "application/ld+json" },
      children: buildLandingJsonLd(),
      injectTo: "head",
    },
  ];
}

export function getAppHeadTags(): HtmlTagDescriptor[] {
  return [
    {
      tag: "meta",
      attrs: {
        name: "description",
        content: "Pair your browser to a local Browcode daemon over an end-to-end encrypted WebRTC or WebSocket relay channel.",
      },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { name: "robots", content: "noindex, nofollow" },
      injectTo: "head",
    },
    {
      tag: "link",
      attrs: { rel: "canonical", href: `${APP_URL}/` },
      injectTo: "head",
    },
  ];
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Semantic HTML placed inside #root for non-JS search crawlers, AI fetchers, and curl.
 * React's createRoot(rootEl).render(...) cleanly replaces this on client mount.
 */
export function getLandingSemanticFallback(): string {
  const faqHtml = LANDING_FAQS.map(
    (item) =>
      `<details><summary>${escapeHtml(item.q)}</summary><p>${escapeHtml(item.a)}</p></details>`,
  ).join("");

  const stepsHtml = LANDING_STEPS.map(
    (step) => `<li><strong>${escapeHtml(step.name)}</strong>: ${escapeHtml(step.text)}</li>`,
  ).join("");

  return `
      <div class="browcode-static-shell" style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:system-ui,-apple-system,sans-serif;line-height:1.6">
        <header>
          <nav aria-label="Main">
            <a href="${LANDING_URL}/">Browcode</a>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
            <a href="${APP_URL}/pair">Open workspace</a>
            <a href="${GITHUB_URL}">GitHub</a>
          </nav>
        </header>
        <main>
          <section>
            <h1>Your local IDE, anywhere.</h1>
            <p>${escapeHtml(SEO_DESCRIPTION)}</p>
            <pre><code>npx browcode .</code></pre>
            <p><a href="${APP_URL}/pair">Open workspace</a></p>
          </section>
          <section id="features">
            <h2>Features</h2>
            <ul>
              <li><strong>Code editor</strong>: Edit the files on your laptop or VM. Every save goes straight to disk.</li>
              <li><strong>Coding agents</strong>: Work with OpenCode, Claude, Codex, Gemini or Kiro in the same project.</li>
              <li><strong>Integrated terminal</strong>: Run builds and tests with your own shell, tools and environment variables.</li>
              <li><strong>Source control</strong>: Review diffs, stage changes and commit with your existing Git setup.</li>
            </ul>
          </section>
          <section id="how">
            <h2>How it works</h2>
            <ol>${stepsHtml}</ol>
          </section>
          <section id="faq">
            <h2>FAQ</h2>
            ${faqHtml}
          </section>
        </main>
        <footer>
          <p>Browcode — End-to-end encrypted browser IDE for local folders. <a href="${GITHUB_URL}">Source on GitHub</a>.</p>
        </footer>
      </div>`;
}
