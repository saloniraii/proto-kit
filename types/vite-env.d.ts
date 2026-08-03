/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

interface ImportMetaEnv {
  readonly NODE_ENV: string
  readonly PUBLIC_AG_GRID_LICENSE: string
  readonly PUBLIC_CYPRESS_RUN: string
  readonly PUBLIC_DESIGNER_TABULAR_DEBUG: string
  readonly PUBLIC_GIT_SHA: string
  readonly PUBLIC_HONEYBADGER_API_KEY: string
  readonly PUBLIC_OPENAI_API_KEY: string
  readonly PUBLIC_SHOW_REDUX_LOGS: string
  readonly PUBLIC_SLACK_CLIENT_ID: string
  readonly PUBLIC_SPLIT_API_KEY: string
  readonly PUBLIC_TABLE_DEBUG_LEVEL:
    | "debugAll"
    | "debugColumns"
    | "debugHeaders"
    | "debugRows"
    | "debugTable"
  readonly PUBLIC_USE_PROFILER: string
  readonly PUBLIC_WEBSOCKET_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
  glob: ImportGlobFunction
  globEager: ImportGlobEagerFunction
  url: string
}

declare module "*.mdx" {
  const MDXComponent: (props: any) => JSX.Element
  export default MDXComponent
}
