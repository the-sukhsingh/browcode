# Browcode

Browcode lets you work on a folder on your machine from a browser. A local daemon exposes the folder's files, git, terminals and an OpenCode coding agent. The web IDE connects to the daemon through an end-to-end encrypted channel. A small relay server introduces the two sides and forwards encrypted traffic when a direct WebRTC connection is not possible.

## How it works

1. You start the daemon in a folder. It registers a room on the relay and prints a pairing URL, a pairing code and a QR code.
2. You open the pairing URL in a browser. The pairing secret travels in the URL fragment (`/connect#<token>`), so the relay never sees it.
3. The browser and daemon run an X25519 key exchange and prove they share the pairing secret with an HMAC.
4. They then try to open WebRTC data channels. If that fails, they send AES-256-GCM encrypted frames through the relay's WebSocket.
5. The web IDE calls the daemon over JSON RPC (`fs.*`, `git.*`, `pty.*`, `agent.*`, `session.*`) and receives events such as file changes, terminal output and agent message deltas.

After the first pairing the browser holds a reconnect token, valid for 12 hours by default, so a page reload does not need a new code.

## Repository layout

This is a pnpm workspace built with Turborepo.

| Path | Package | What it does |
| --- | --- | --- |
| `apps/daemon` | `browcode` | Node CLI (`browcode`). Serves files, git, PTY terminals and the agent for one workspace folder. |
| `apps/web` | `@browcode/web` | Vite and React web IDE: file explorer, Monaco editor, xterm terminal, git panel, search and the agent sidebar. |
| `apps/relay` | `@browcode/relay` | WebSocket signaling and fallback relay. Holds rooms in memory and only sees ciphertext. |
| `packages/protocol` | `@browcode/protocol` | Zod schemas for RPC methods, events, relay messages and chunking. Shared by every other package. |
| `packages/crypto` | `@browcode/crypto` | X25519, HKDF and AES-256-GCM session encryption built on the `@noble` libraries. |
| `packages/transport-client` | `@browcode/transport-client` | Browser-side transport: authentication, WebRTC with relay fallback, and the RPC client. |

## Requirements

- Node.js 20 or newer
- pnpm 11 (`corepack enable` picks up the version from `package.json`)
- git, for the git panel
- Build tools for `node-pty` if no prebuilt binary exists for your platform

## Getting started

Install dependencies and build every package:

```sh
pnpm install
pnpm build
```

Start the three processes in separate terminals:

```sh
# 1. Relay on ws://127.0.0.1:8787/ws
pnpm --filter @browcode/relay start

# 2. Web IDE on http://localhost:3000
pnpm --filter @browcode/web dev

# 3. Daemon for the folder you want to open
node apps/daemon/dist/cli.js /path/to/project
```

Open the URL the daemon prints. To pair from another device, start the web IDE and relay on addresses that device can reach and pass them with `--web` and `--relay`, then scan the QR code.

The daemon runs from `dist`, so run `pnpm --filter browcode build` after changing daemon code. To run the daemon from source with reload on save, use `pnpm --filter browcode dev`.

## Daemon options

```
browcode [dir] [options]

  -r, --relay <url>              Relay WebSocket URL (default: wss://relay.browcode.sukhjitsingh.tech/ws)
  -w, --web <url>                Web IDE origin URL (default: https://app.browcode.sukhjitsingh.tech)
      --allow-workspace-switch   Allow switching folders from the browser UI
      --roots <paths>            Comma-separated allowed workspace root folders
      --session-ttl <hours>      Reconnect token TTL in hours (default: 12)
      --opencode-url <url>       Connect to an existing opencode serve URL
      --no-qr                    Suppress terminal QR code output
  -h, --help                     Show this help message
```

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `BROWCODE_RELAY_URL` | daemon | Relay URL when `--relay` is not given. |
| `BROWCODE_WEB_URL` | daemon | Web origin used to build the pairing URL when `--web` is not given. |
| `BROWCODE_OPENCODE_BIN` | daemon | Path to the `opencode` binary to start. |
| `VITE_BROWCODE_RELAY_URL` | web | Relay URL baked into the web build. |
| `VITE_APP_URL` | web | App origin linked from the landing-only build (`https://app.browcode.sukhjitsingh.tech`). |
| `VITE_LANDING_URL` | web | Landing origin linked from the app-only build (`https://browcode.sukhjitsingh.tech`). |
| `HOST`, `PORT` | relay | Listen address. Defaults are `0.0.0.0` and `8787`. |
| `ROOM_TTL_MS` | relay | How long an idle room lives. Default is 24 hours. |
| `MAX_MESSAGE_BYTES` | relay | Largest accepted frame. Default is 1 MiB. |
| `ICE_SERVERS` | relay | JSON array of ICE servers sent to peers. Defaults to the Cloudflare and Google STUN servers. |

## The coding agent

The agent sidebar talks to [OpenCode](https://opencode.ai) through `@opencode-ai/sdk`. The daemon starts an OpenCode server for the workspace on first use. It looks for the binary in this order:

1. `BROWCODE_OPENCODE_BIN`
2. The `opencode-ai@1.19.6` package bundled with the daemon
3. `opencode` on your `PATH`

The SDK targets the OpenCode 1.x server API. OpenCode 2.x serves a different API, and the daemon reports it as unsupported. If you already run `opencode serve`, pass its URL with `--opencode-url` and the daemon will not start its own.

The sidebar is built from shadcn components and AI Elements. It shows agent and model selection, streamed messages, reasoning, tool calls with approval prompts, todos, changed files, context usage, and checkpoints that revert a session to an earlier message. Type `@` in the composer to attach workspace files.

## Development

Run these from the repository root:

```sh
pnpm typecheck   # tsc across all packages
pnpm test        # vitest across all packages
pnpm build       # build everything through turbo
pnpm clean       # remove build output
```

To work on one package, filter by name, for example `pnpm --filter @browcode/web typecheck`.

## Security notes

- The relay routes messages by room ID and cannot read RPC traffic. Treat it as untrusted.
- Anyone with the pairing URL or code can control the workspace, including running shell commands. Share it only with yourself.
- The daemon serves one folder. File operations outside it are rejected. Workspace switching is off unless you pass `--allow-workspace-switch`, and `--roots` limits which folders a client may switch to.
