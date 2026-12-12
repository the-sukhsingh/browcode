/**
 * Agents Browcode runs over the Agent Client Protocol (ACP).
 *
 * Browcode only starts the official program the user installed and talks to it over
 * stdin/stdout. Each program signs in on its own; Browcode never reads, stores or
 * forwards a login token. Claude and Codex run with an API key from the user's
 * environment only, because their vendors do not allow third-party apps to use
 * consumer subscription logins.
 */
export interface AcpAgentPreset {
  id: string;
  displayName: string;
  /** Executable name looked up on PATH. */
  command: string;
  args: string[];
  /** Environment variable that overrides the executable path. */
  binEnv: string;
  /** API key variables, in order of preference. The first one set is used. */
  apiKeyEnv?: string[];
  /** When true the agent is unavailable unless one of `apiKeyEnv` is set. */
  requireApiKey?: boolean;
  /** Extra environment for the agent process. */
  env?: Record<string, string>;
  /** Shown when the executable is missing. */
  installHint: string;
  /** Shown when the agent asks for a sign-in Browcode cannot do for it. */
  signInHint: string;
  termsUrl: string;
}

export const ACP_AGENT_PRESETS: AcpAgentPreset[] = [
  {
    id: "kiro",
    displayName: "Kiro",
    command: "kiro-cli",
    args: ["acp"],
    binEnv: "BROWCODE_KIRO_BIN",
    installHint: "Install Kiro CLI (https://kiro.dev/cli) or set BROWCODE_KIRO_BIN.",
    signInHint: "Sign in by running `kiro-cli login` in a terminal, then try again.",
    termsUrl: "https://kiro.dev/license/",
  },
  {
    id: "gemini",
    displayName: "Gemini CLI",
    command: "gemini",
    args: ["--acp"],
    binEnv: "BROWCODE_GEMINI_BIN",
    apiKeyEnv: ["GEMINI_API_KEY"],
    installHint: "Install Gemini CLI (npm install -g @google/gemini-cli) or set BROWCODE_GEMINI_BIN.",
    signInHint: "Run `gemini` in a terminal once to sign in, or set GEMINI_API_KEY, then try again.",
    termsUrl: "https://geminicli.com/docs/resources/tos-privacy/",
  },
  {
    id: "claude",
    displayName: "Claude",
    command: "claude-agent-acp",
    args: [],
    binEnv: "BROWCODE_CLAUDE_BIN",
    apiKeyEnv: ["ANTHROPIC_API_KEY"],
    requireApiKey: true,
    installHint:
      "Install the Claude ACP adapter (npm install -g @agentclientprotocol/claude-agent-acp) or set BROWCODE_CLAUDE_BIN.",
    signInHint: "Set ANTHROPIC_API_KEY in the environment that starts Browcode, then restart it.",
    termsUrl: "https://www.anthropic.com/legal/commercial-terms",
  },
  {
    id: "codex",
    displayName: "Codex",
    command: "codex-acp",
    args: [],
    binEnv: "BROWCODE_CODEX_BIN",
    apiKeyEnv: ["CODEX_API_KEY", "OPENAI_API_KEY"],
    requireApiKey: true,
    // Hides the ChatGPT browser login so the adapter offers the API key method only.
    env: { NO_BROWSER: "1" },
    installHint:
      "Install the Codex ACP adapter (npm install -g @agentclientprotocol/codex-acp) or set BROWCODE_CODEX_BIN.",
    signInHint: "Set CODEX_API_KEY or OPENAI_API_KEY in the environment that starts Browcode, then restart it.",
    termsUrl: "https://openai.com/policies/",
  },
];
