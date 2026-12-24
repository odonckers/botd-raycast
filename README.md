# raybot

Open a [botd session](https://botd.sh/commands#botd-sessions), follow replies and answer pending approvals in Raycast. The extension connects to the local daemon through its [wire protocol](https://botd.sh/specs/wire) over a Unix socket.

The repository is [raybot](https://github.com/odonckers/raybot). Raycast
still identifies the extension as `botd`, so existing shortcuts keep working.
See the [client guide](https://botd.sh/clients/#raybot).

## Setup

1. [Install botd](https://botd.sh/install) and start the daemon. Use `botd service install` for a user service.
2. To load this checkout on a Mac with Raycast and Node.js 22, run the commands below from the repository root.

```sh
npm ci
npm run dev
```

Open **Sessions** in Raycast and choose a session to follow.

The extension looks for `$XDG_RUNTIME_DIR/botd/server.sock`, falling back to `$XDG_STATE_HOME/botd/run/server.sock` (normally `~/.local/state/botd/run/server.sock`). If Raycast cannot see your shell's environment, copy the socket path from `botd status` into **Socket Path**.

## Daemon compatibility

[CI](./.github/workflows/ci.yml) tests the client against the botd commit in [protocol/SOURCE](./protocol/SOURCE). That revision has separate `botd` and `bot` binaries. The [integration tests](./test) also accept the unified `botd` binary. The extension connects over the socket without launching either command.

## Commands

| Command | What it does |
| --- | --- |
| Sessions | Every session, grouped by project and updated live. Open one to read it as it runs, message it, stop it or archive it. |
| New Session | Pick a project, or a folder for a new one, and send the first message. |
| Decisions | The approvals and questions your sessions are waiting on. Answer them here. |
| botd Status | A menu bar item with running sessions and waiting decisions. |

## Raycast AI

Try `@botd what are my sessions doing?` in Raycast AI. It can list sessions, read one, start one, send a message and wait for the reply, list decisions and answer an approval. Anything that starts work or answers a decision asks you to confirm first.

The **Reply Timeout** preference sets how long Raycast AI waits for a reply before it reports the session as still running.

## What comes next

See the [botd roadmap](https://github.com/odonckers/botd/blob/main/ROADMAP.md) for daemon features. The commands above describe what this extension supports today.

## Contributing

Run `npm test` for the Node.js checks and `npm run protocol -- --check` to verify generated types. See [AGENTS.md](./AGENTS.md) for daemon fixtures, build checks and Raycast requirements.

## License

[MIT](./LICENSE).
