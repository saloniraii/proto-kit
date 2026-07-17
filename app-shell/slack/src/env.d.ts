/// <reference types="vite/client" />

declare module '*.md?raw' {
  const src: string;
  export default src;
}

interface ImportMetaEnv {
  readonly VITE_ANTHROPIC_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
