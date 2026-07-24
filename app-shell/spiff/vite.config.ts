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
      design_system: srcAlias("design_system"),
      lib: srcAlias("lib"),
      routes: srcAlias("routes"),
      shared: srcAlias("shared"),
      styles: srcAlias("styles"),
      utilities: srcAlias("utilities"),
      src: path.resolve(__dirname, "src"),
    },
  },
  server: { port: 3000 },
})
