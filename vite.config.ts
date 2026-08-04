import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolveGatewayKey } from './scripts/resolve-gateway-key.mjs'

// The gateway host is non-secret (VPN-gated; the key is the secret, not this
// URL), so bake it in as a default — a fresh clone works with no `.env`.
const DEFAULT_GATEWAY_URL = 'https://eng-ai-model-gateway.sfproxy.devx-preprod.aws-esvc1-useast2.aws.sfdc.cl'
const DEFAULT_GATEWAY_MODEL = 'claude-sonnet-4-5-20250929'

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const llmGatewayUrl = env.VITE_LLM_GATEWAY_URL || DEFAULT_GATEWAY_URL
  const validationModel = env.VITE_LLM_DEFAULT_GATEWAY_MODEL || DEFAULT_GATEWAY_MODEL
  const resolved = await resolveGatewayKey(env, llmGatewayUrl, validationModel)
  // Only trust a key the resolver vouched for. `ok: false` → no key wired in.
  const llmGatewayKey = resolved.ok ? resolved.key : undefined

  if (resolved.ok) {
    if (resolved.validated) {
      console.log(`[llm-proxy] key resolved from: ${resolved.source} (verified against the gateway)`)
    } else {
      console.warn(
        `[llm-proxy] key resolved from: ${resolved.source} but could NOT be verified ` +
          '(gateway unreachable — are you on VPN?). Using it unverified; requests may 401.',
      )
    }
  } else {
    const detail =
      resolved.reason === 'no-gateway-url'
        ? 'VITE_LLM_GATEWAY_URL is not set — nothing to proxy to.'
        : resolved.reason === 'all-rejected'
          ? 'every discovered key was rejected by the gateway.'
          : 'no LLM Gateway key found in any source.'
    console.warn(
      `[llm-proxy] no usable LLM Gateway key: ${detail} The Slackbot AI will not respond.\n` +
        '[llm-proxy]   Fix: copy .env.example to .env and paste your key into LLM_GATEWAY_KEY\n' +
        '[llm-proxy]   (see the setup steps in .env.example).',
    )
  }

  return {
    plugins: [tailwindcss(), react()],
    base: process.env.VITE_BASE_PATH ?? './',
    // Surface URL/model to the client (it uses them to decide if the bot is
    // configured) so the baked-in defaults apply with no `.env`. The key is
    // never defined here — it stays server-side in the proxy below.
    define: {
      'import.meta.env.VITE_LLM_GATEWAY_URL': JSON.stringify(llmGatewayUrl),
      'import.meta.env.VITE_LLM_DEFAULT_GATEWAY_MODEL': JSON.stringify(validationModel),
    },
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
