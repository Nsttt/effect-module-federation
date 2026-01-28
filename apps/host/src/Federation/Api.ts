import { HttpApiEndpoint, HttpApiGroup, OpenApi } from "@effect/platform"
import { Schema } from "effect"

export class FederationApi extends HttpApiGroup.make("federation")
  .add(
    HttpApiEndpoint.post("call", "/federated")
      .setPayload(Schema.Unknown)
      .addSuccess(Schema.Unknown)
  )
  .annotate(OpenApi.Title, "Federation")
  .annotate(
    OpenApi.Description,
    "Proxy requests to a Module Federation remote handler."
  )
{}
