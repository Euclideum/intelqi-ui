import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// The desk (intelqi_theme) takes its palette from tokens/desk.scss, which is
// generated from src/intelqi/styles. A palette change has to regenerate it.
describe('tokens/desk.scss', () => {
  it('is generated from the current palette', () => {
    const script = path.resolve(__dirname, 'export-desk-tokens.mjs')
    expect(() => execFileSync(process.execPath, [script, '--check'], { stdio: 'pipe' })).not.toThrow()
  })
})
