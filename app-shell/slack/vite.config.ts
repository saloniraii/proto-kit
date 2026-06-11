import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs/promises'
import path from 'node:path'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    {
      name: 'content-editor-save-endpoint',
      configureServer(server) {
        server.middlewares.use('/__content/save', async (req, res, next) => {
          if (req.method !== 'POST') {
            next()
            return
          }

          try {
            const chunks: Uint8Array[] = []
            await new Promise<void>((resolve, reject) => {
              req.on('data', (chunk) => chunks.push(chunk))
              req.on('end', () => resolve())
              req.on('error', (error) => reject(error))
            })

            const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'))
            const outputPath = path.resolve(process.cwd(), 'src/content/editable-content.json')
            await fs.writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')

            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true }))
          } catch (error) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: 'Failed to save content file' }))
          }
        })
      },
    },
  ],
  base: process.env.VITE_BASE_PATH ?? './',
  server: {
    host: 'localhost',
    port: 54321,
    strictPort: false,
  },
  preview: {
    host: 'localhost',
    port: 54321,
    strictPort: false,
  },
  resolve: {
    // Reads `compilerOptions.paths` from tsconfig so the alias map lives in
    // a single place (the TS config) instead of being mirrored between TS and Vite.
    // Vite 6+ supports this natively; no extra plugin needed.
    tsconfigPaths: true,
  },
})
