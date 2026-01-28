import { createInstance, type ModuleFederationRuntimePlugin } from "@module-federation/runtime"
import { HttpApiBuilder, HttpServerRequest, HttpServerResponse } from "@effect/platform"
import { Effect } from "effect"
import { createRequire } from "node:module"
import { Api } from "../Api.js"

type RemoteRequest = {
  method: string
  path: string
  query: Record<string, string | Array<string>>
  body: unknown
  user: { id: string }
}

type RemoteResponse = {
  status: number
  body: unknown
  headers?: Record<string, string>
}

type RemoteHandler = (input: RemoteRequest) => Promise<RemoteResponse> | RemoteResponse
type RemoteModule = RemoteHandler | { default: RemoteHandler }

declare global {
  // eslint-disable-next-line no-var
  var require: NodeRequire
}

if (typeof globalThis.require !== "function") {
  globalThis.require = createRequire(import.meta.url)
}

const remoteEntry =
  process.env.MF_REMOTE_ENTRY ?? "http://localhost:3022/mf-manifest.json"

const ssrPublicPathPlugin = (): ModuleFederationRuntimePlugin => ({
  name: "ssr-public-path-fallback",
  loadRemoteSnapshot: async (args: { remoteSnapshot: unknown }) => {
    const snapshot = args.remoteSnapshot as {
      publicPath?: string
      ssrPublicPath?: string
    }
    if (!snapshot.ssrPublicPath && snapshot.publicPath) {
      snapshot.ssrPublicPath = snapshot.publicPath
    }
    return args
  }
})

const mf = createInstance({
  name: "effect_host",
  remotes: [
    {
      name: "effect_remote",
      entry: remoteEntry
    }
  ],
  plugins: [ssrPublicPathPlugin()]
})

let remoteHandlerPromise: Promise<RemoteHandler> | undefined

const getRemoteHandler = (): Promise<RemoteHandler> => {
  if (!remoteHandlerPromise) {
    remoteHandlerPromise = mf
      .loadRemote<RemoteModule | null>("effect_remote/api-handler")
      .then((module: RemoteModule | null): RemoteHandler => {
        const handler =
          module && typeof module === "object" && "default" in module
            ? module.default
            : module
        if (!handler) {
          throw new Error("remote_handler_not_found")
        }
        return handler
      })
      .catch((error: unknown) => {
        remoteHandlerPromise = undefined
        throw error
      })
  }
  return remoteHandlerPromise
}

const toUrl = (rawUrl: string) => {
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
    return new URL(rawUrl)
  }
  return new URL(rawUrl, "http://localhost")
}

const toRemoteRequest = (
  request: HttpServerRequest.HttpServerRequest,
  payload: unknown
): RemoteRequest => {
  const url = toUrl(request.url)

  return {
    method: request.method,
    path: url.pathname,
    query: HttpServerRequest.searchParamsFromURL(url),
    body: payload,
    user: {
      id: "u_123"
    }
  }
}

const toRemoteResponse = (response: RemoteResponse) =>
  HttpServerResponse.unsafeJson(response.body, {
    status: response.status,
    headers: response.headers
  })

const remoteUnavailableResponse = (error: unknown) =>
  HttpServerResponse.unsafeJson(
    {
      ok: false,
      error: "remote_unavailable",
      message: error instanceof Error ? error.message : "unknown_error"
    },
    { status: 502 }
  )

export const HttpFederationLive = HttpApiBuilder.group(
  Api,
  "federation",
  (handlers) =>
    handlers.handle("call", ({ payload, request }) =>
      Effect.promise(() =>
        getRemoteHandler()
          .then((handler) => handler(toRemoteRequest(request, payload)))
          .then(toRemoteResponse)
      ).pipe(
        Effect.catchAll((error) =>
          Effect.succeed(remoteUnavailableResponse(error))
        )
      )
    )
)
