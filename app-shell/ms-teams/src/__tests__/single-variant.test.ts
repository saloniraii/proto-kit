// src/__tests__/single-variant.test.ts
/// <reference types="node" />
import { existsSync } from 'node:fs'
import { describe, it, expect } from 'vitest'

describe('single-variant collapse', () => {
  it('has deleted the demoVariant machinery', () => {
    // The multi-variant build matrix has been retired: every
    // `DEMO_VARIANT === 'x'` gate was folded to its `gadesign`
    // value and the module itself removed.  Assert the source
    // file is gone so a resurrected variant switch fails CI.
    expect(existsSync('src/shell/demoVariant.ts')).toBe(false)
  })
})
