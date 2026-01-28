# Effect HTTP Server Example

## Getting Started

Make sure to create a `.env` file in the root of the repository based on the `.env.example` file.

## Module Federation

This repo includes a Module Federation remote under `apps/remote` and a host endpoint at `POST /federated`.

1. `pnpm --dir apps/remote install`
2. `pnpm --dir apps/remote dev`
3. `pnpm dev`

Override the remote manifest entry with `MF_REMOTE_ENTRY` (defaults to `http://localhost:3022/mf-manifest.json`).

### Confirm It Works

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

### Why This Approach

- Runtime plugin loading without redeploying the host.
- Clear isolation: host stays stable, remotes iterate fast.
- Safer rollbacks: pin or swap remote manifest versions.
- Scales teams: independent ownership and release cadence.
- Works across runtimes (Node, edge, workers) with the same contract.
- Keeps the API surface typed and explicit in the host.

### Selling Points

- Ship experiments as remotes; remove by changing a URL.
- Reduce blast radius: failure maps to a single remote handler.
- Enable canary/gradual rollout via manifest routing.
- Share infra (auth, logging, tracing) in the host, while remotes focus on features.

### More Examples

Use a different remote at runtime:

```sh
MF_REMOTE_ENTRY=https://cdn.example.com/remote/mf-manifest.json pnpm dev
```

Swap endpoints via path-based routing (one remote per domain area):

```
accounts  -> effect_remote/accounts-handler
people    -> effect_remote/people-handler
groups    -> effect_remote/groups-handler
```
