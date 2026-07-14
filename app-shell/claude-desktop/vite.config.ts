import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  plugins: [tailwindcss(), react()],
  base: process.env.VITE_BASE_PATH ?? './',
  resolve: {
    alias: {
      '@claude/components': path.resolve(__dirname, './src/components'),
      '@lib/claude-kit': path.resolve(__dirname, './src/lib/claude-kit'),
      '@data': path.resolve(__dirname, './src/data'),
    },
  },
})
