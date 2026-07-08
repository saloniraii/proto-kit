import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss(), react()],
  base: process.env.VITE_BASE_PATH ?? './',
  resolve: {
    // Reads `compilerOptions.paths` from tsconfig so the alias map lives in
    // a single place (the TS config) instead of being mirrored between TS and Vite.
    // Vite 6+ supports this natively; no extra plugin needed.
    tsconfigPaths: true,
  },
})
