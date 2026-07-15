import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import {
  parseTableauCloudViewUrlWithEnv,
  previewFromParsedCloud,
  previewFromPrototypeUrl,
  tableauEnvFromProcessEnv,
} from './src/lib/tableauCloudCore.ts'

/** Dev-only JSON preview for `/api/tableau/unfurl` — path-based titles (no PAT). */
function tableauUnfurlApiPlugin(): Plugin {
  return {
    name: 'tableau-unfurl-api',
    configureServer(server) {
      server.middlewares.use('/api/tableau/unfurl', (req, res, next) => {
        if (req.method !== 'GET') return next()
        try {
          const urlObj = new URL(req.url ?? '', 'http://localhost')
          const rawTarget = urlObj.searchParams.get('url')
          if (!rawTarget) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'missing url query parameter' }))
            return
          }
          const target = decodeURIComponent(rawTarget)
          const env = tableauEnvFromProcessEnv(loadEnv(server.config.mode, process.cwd(), ''))
          const parsed = parseTableauCloudViewUrlWithEnv(target, env)
          if (parsed) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(previewFromParsedCloud(parsed)))
            return
          }
          const proto = previewFromPrototypeUrl(target)
          if (proto) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(proto))
            return
          }
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'unrecognized Tableau URL' }))
        } catch (e) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: e instanceof Error ? e.message : 'error' }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), tableauUnfurlApiPlugin()],
  base: './',
  server: { port: 5174 },
})
