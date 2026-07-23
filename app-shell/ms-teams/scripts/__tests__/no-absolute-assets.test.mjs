import { readFileSync, existsSync } from 'node:fs'
import { describe, it, expect } from 'vitest'

describe('build contract: sub-path portability', () => {
  it('dist/index.html has no root-absolute asset URLs', () => {
    const p = 'dist/index.html'
    expect(existsSync(p), 'run `npm run build:preview` first').toBe(true)
    const html = readFileSync(p, 'utf8')
    // No src="/…" or href="/…" (root-absolute) — must be relative for sub-path hosting.
    expect(html).not.toMatch(/(src|href)="\/(?!\/)/)
  })
})
