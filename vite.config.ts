import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const llmGatewayUrl = env.VITE_LLM_GATEWAY_URL
  const llmGatewayKey = env.LLM_GATEWAY_KEY

  return {
    plugins: [tailwindcss(), react()],
    base: process.env.VITE_BASE_PATH ?? './',
    resolve: {
      tsconfigPaths: true,
    },
    server: {
      proxy: llmGatewayUrl
        ? {
            '/api/llm': {
              target: llmGatewayUrl,
              changeOrigin: true,
              secure: false,
              rewrite: (path) => path.replace(/^\/api\/llm/, ''),
              configure: (proxy) => {
                proxy.on('proxyReq', (proxyReq, req) => {
                  if (llmGatewayKey) {
                    proxyReq.setHeader('Authorization', `Bearer ${llmGatewayKey}`)
                  }
                  console.log(
                    `[llm-proxy] → ${req.method} ${proxyReq.path} ` +
                      `(key: ${llmGatewayKey ? 'present' : 'MISSING'})`,
                  )
                })
                proxy.on('proxyRes', (proxyRes, req) => {
                  let body = ''
                  proxyRes.on('data', (chunk) => {
                    if (body.length < 4096) body += chunk.toString('utf8')
                  })
                  proxyRes.on('end', () => {
                    if (proxyRes.statusCode && proxyRes.statusCode >= 400) {
                      console.log(
                        `[llm-proxy] ← ${proxyRes.statusCode} ${req.method} ${req.url}\n` +
                          `[llm-proxy]   body: ${body.slice(0, 500) || '(empty)'}`,
                      )
                    } else {
                      console.log(`[llm-proxy] ← ${proxyRes.statusCode} ${req.method} ${req.url}`)
                    }
                  })
                })
                proxy.on('error', (err, req) => {
                  console.error(`[llm-proxy] ✗ ${req.method} ${req.url}: ${err.message}`)
                })
              },
            },
          }
        : undefined,
    },
  }
})
