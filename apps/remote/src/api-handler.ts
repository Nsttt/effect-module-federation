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

const apiHandler = async (request: RemoteRequest): Promise<RemoteResponse> => {
  return {
    status: 200,
    headers: {
      "x-mf-remote": "effect-remote"
    },
    body: {
      ok: true,
      source: "mf-remote",
      request,
      note: "Served by Module Federation remote handler."
    }
  }
}

export default apiHandler
