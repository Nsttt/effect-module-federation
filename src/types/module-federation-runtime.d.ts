declare module "@module-federation/runtime" {
  export type ModuleFederationRuntimePlugin = {
    name: string
    loadRemoteSnapshot?: (args: { remoteSnapshot: unknown }) => Promise<unknown> | unknown
  }

  export type ModuleFederation = {
    loadRemote: <T>(id: string) => Promise<T | null>
  }

  export function createInstance(options: {
    name: string
    remotes: Array<{ name: string; entry: string }>
    plugins?: Array<ModuleFederationRuntimePlugin>
  }): ModuleFederation
}
