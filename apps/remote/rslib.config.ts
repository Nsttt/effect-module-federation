import { pluginModuleFederation } from "@module-federation/rsbuild-plugin"
import { defineConfig } from "@rslib/core"
import mfConfig from "./module-federation.config"

export default defineConfig({
  source: {
    entry: {
      main: "./src/index.ts"
    }
  },
  output: {
    cleanDistPath: true
  },
  lib: [
    {
      format: "mf",
      output: {
        distPath: {
          root: "./dist/mf"
        }
      }
    }
  ],
  server: {
    port: 3022
  },
  tools: {
    rspack: {
      optimization: {
        minimize: false
      }
    }
  },
  plugins: [pluginModuleFederation(mfConfig, { target: "node" })]
})
