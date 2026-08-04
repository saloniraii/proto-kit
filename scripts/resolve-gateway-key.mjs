import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

/**
 * Collect candidate gateway keys in priority order: an explicit .env override
 * first, then the token slack-claude / Claude Code writes to settings.json.
 *
 * @param {Record<string, string>} env  Vite's loaded env (from loadEnv)
 * @returns {{ key: string, source: string }[]}
 */
function collectCandidates(env) {
  const candidates = []

  const explicit = env.LLM_GATEWAY_KEY
  if (explicit && explicit !== 'sk-paste-your-key-here') {
    candidates.push({ key: explicit, source: '.env (LLM_GATEWAY_KEY)' })
  }

  try {
    const settingsPath = join(homedir(), '.claude', 'settings.json')
    const settings = JSON.parse(readFileSync(settingsPath, 'utf8'))
    const token = settings?.env?.ANTHROPIC_AUTH_TOKEN
    if (typeof token === 'string' && token.startsWith('sk-')) {
      candidates.push({ key: token, source: '~/.claude/settings.json (ANTHROPIC_AUTH_TOKEN)' })
    }
  } catch (err) {
    // A missing file is the normal case — most machines have no settings.json.
    // Anything else (corrupt JSON, bad permissions) means the user likely
    // expected their key here, so surface a hint instead of silently skipping.
    if (err.code !== 'ENOENT') {
      console.warn(`[llm-proxy] could not read ~/.claude/settings.json: ${err.message}`)
    }
  }

  return candidates
}

/**
 * Ping the gateway once to classify a key. 'rejected' vs 'unreachable' is
 * split so the caller can tell a bad key from an off-VPN gateway.
 *
 * @param {string} gatewayUrl
 * @param {string} key
 * @param {string} model
 * @returns {Promise<'valid' | 'rejected' | 'unreachable'>}
 */
async function probeKey(gatewayUrl, key, model) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const res = await fetch(`${gatewayUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1,
        messages: [{ role: 'user', content: 'ping' }],
      }),
      signal: controller.signal,
    })
    if (res.ok) return 'valid'
    // The gateway answered. A 4xx means it looked at the key and refused it;
    // a 5xx means the gateway itself is unhealthy, which tells us nothing about the key.
    return res.status >= 400 && res.status < 500 ? 'rejected' : 'unreachable'
  } catch {
    // Network error / timeout / abort — the gateway isn't reachable.
    return 'unreachable'
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Resolve a usable gateway key for the dev proxy. Runs in Node only, so the
 * key never reaches the browser bundle. Returns a discriminated result — the
 * caller fails loudly on `ok: false` rather than trusting a key that 401s later.
 *
 * @param {Record<string, string>} env       Vite's loaded env (from loadEnv)
 * @param {string} gatewayUrl                 VITE_LLM_GATEWAY_URL
 * @param {string} model                      model id used for the validation ping
 * @returns {Promise<{ ok: true, key: string, source: string, validated: boolean, reason?: string } | { ok: false, reason: string }>}
 */
export async function resolveGatewayKey(env, gatewayUrl, model) {
  const candidates = collectCandidates(env)
  if (candidates.length === 0) {
    return { ok: false, reason: 'no-candidates' }
  }
  if (!gatewayUrl) {
    // Nothing to proxy to or validate against — don't hand back an unchecked key.
    return { ok: false, reason: 'no-gateway-url' }
  }

  for (const candidate of candidates) {
    const outcome = await probeKey(gatewayUrl, candidate.key, model)
    if (outcome === 'valid') {
      return { ok: true, key: candidate.key, source: candidate.source, validated: true }
    }
    if (outcome === 'unreachable') {
      // Gateway down / off-VPN: every candidate fails the same way, so trust the
      // top one but flag it unverified rather than falsely reporting "no key".
      return {
        ok: true,
        key: candidate.key,
        source: candidate.source,
        validated: false,
        reason: 'gateway-unreachable',
      }
    }
    console.warn(`[llm-proxy] key from ${candidate.source} was rejected by the gateway — trying next source`)
  }

  return { ok: false, reason: 'all-rejected' }
}
