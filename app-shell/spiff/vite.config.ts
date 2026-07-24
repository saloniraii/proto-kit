import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import sassGlobImports from "vite-plugin-sass-glob-import"
import svgr from "vite-plugin-svgr"

const srcAlias = (name: string) => path.resolve(__dirname, `src/${name}`)

export default defineConfig({
  plugins: [react(), svgr(), sassGlobImports()],
  resolve: {
    alias: {
      "@app/designer": srcAlias("scenes/in_app/designer"),
      actions: srcAlias("redux/actions"),
      design_system: srcAlias("design_system"),
      enumerations: srcAlias("enumerations"),
      files: srcAlias("files"),
      images: srcAlias("images"),
      lib: srcAlias("lib"),
      reducers: srcAlias("redux/reducers"),
      routes: srcAlias("routes"),
      scenes: srcAlias("scenes"),
      shared: srcAlias("shared"),
      styles: srcAlias("styles"),
      types: path.resolve(__dirname, "types"),
      utilities: srcAlias("utilities"),
      src: path.resolve(__dirname, "src"),
    },
  },
  server: { port: 3000 },
})
