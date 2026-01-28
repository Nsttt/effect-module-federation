# Effect Module Federation (Workspace)

Two-app workspace: a host HTTP API (Effect) and a federated remote handler.

## Layout

- `apps/host` - Effect HTTP server (host)
- `apps/remote` - Module Federation remote (node target)

## Getting Started

Install dependencies once at the root:

```sh
pnpm install
```

Create a host env file:

```sh
cp apps/host/.env.example apps/host/.env
```

Run both apps:

```sh
pnpm dev:all
```

Or run separately:

```sh
pnpm dev:remote
pnpm dev:host
```

Override the remote manifest entry with `MF_REMOTE_ENTRY` (default: `http://localhost:3022/mf-manifest.json`).

## Confirm It Works

Expected response includes `x-mf-remote: effect-remote` and a JSON body.

```sh
curl -i -X POST http://localhost:3000/federated \
  -H 'content-type: application/json' \
  -d '{"ping":true}'
```

Example (trimmed):

```json
{
  "ok": true,
  "source": "mf-remote",
  "request": {
    "method": "POST",
    "path": "/federated",
    "query": {},
    "body": { "ping": true },
    "user": { "id": "u_123" }
  },
  "note": "Served by Module Federation remote handler."
}
```

## Why This Approach

- Runtime plugin loading without redeploying the host.
- Clear isolation: host stays stable, remotes iterate fast.
- Safer rollbacks: pin or swap remote manifest versions.
- Scales teams: independent ownership and release cadence.
- Works across runtimes (Node, edge, workers) with the same contract.
- Keeps the API surface typed and explicit in the host.

## Selling Points

- Ship experiments as remotes; remove by changing a URL.
- Reduce blast radius: failure maps to a single remote handler.
- Enable canary/gradual rollout via manifest routing.
- Share infra (auth, logging, tracing) in the host; remotes focus on features.

## More Examples

Use a different remote at runtime:

```sh
MF_REMOTE_ENTRY=https://cdn.example.com/remote/mf-manifest.json pnpm dev:host
```

Swap endpoints via path-based routing (one remote per domain area):

```
accounts  -> effect_remote/accounts-handler
people    -> effect_remote/people-handler
groups    -> effect_remote/groups-handler
```
