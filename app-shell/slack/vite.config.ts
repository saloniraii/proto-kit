import { defineConfig } from 'vite'
import { resolve } from 'node:path'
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
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
        checkout: resolve(__dirname, 'checkout.html'),
      },
    },
  },
})
