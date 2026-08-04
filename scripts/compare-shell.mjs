import { chromium } from "@playwright/test"
import { mkdir } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { dirname, resolve } from "node:path"

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(__dirname, "..", "screenshots")
await mkdir(outDir, { recursive: true })

const JWT =
  "eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyX2lkIjo3NjExOTQzOSwibG9naW5faWQiOjkwNjU0OTAxMCwiY29tcGFueV91dWlkIjoiNTM2NzAwMjQtNzkxMC01MGM1LWE5N2YtYzkyNThhMDdmOGZhIiwiZXhwIjoxNzg1MDE1MTM0fQ.itbgTL02cOhvT_T2aA2eUZb6LvyIjww7ykV34Xh47woPKVBhdgm5FqdsrbgfD8Y8zaSjyN6sccE8p4Uf2avGCw"

const routes = [
  { key: "commissions", real: "/",            proto: "/commissions" },
  { key: "teams",       real: "/teams",       proto: "/teams" },
  { key: "plans",       real: "/plans/cards", proto: "/plans" },
  { key: "quotas",      real: "/quotas",      proto: "/quotas" },
  { key: "documents",   real: "/documents",   proto: "/documents" },
]

const viewport = { width: 1600, height: 1000 }

const browser = await chromium.launch()
const context = await browser.newContext({ viewport })

await context.addCookies([
  {
    name: "jwt",
    value: JWT,
    domain: "localhost",
    path: "/",
    httpOnly: false,
    secure: false,
    sameSite: "Lax",
  },
])

const page = await context.newPage()

const cap = async (url, file) => {
  console.log(`  → ${url}`)
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 30000 })
  } catch (e) {
    console.log(`     (networkidle timeout, continuing) ${e.message}`)
  }
  await page.waitForTimeout(1500)
  await page.screenshot({ path: resolve(outDir, file), fullPage: false })
}

for (const r of routes) {
  console.log(`\n[${r.key}]`)
  await cap(`http://localhost:8080${r.real}`, `real-${r.key}.png`)
  await cap(`http://localhost:3000${r.proto}`, `proto-${r.key}.png`)
}

await browser.close()
console.log(`\nDone. Screenshots in ${outDir}`)
