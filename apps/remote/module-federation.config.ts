import { createModuleFederationConfig } from "@module-federation/rsbuild-plugin"

export default createModuleFederationConfig({
  name: "effect_remote",
  filename: "remoteEntry.js",
  exposes: {
    "./api-handler": "./src/api-handler.ts"
  },
  dts: false
})
