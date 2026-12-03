// @vitest-environment jsdom
// The tick or cross before a pass or a fail (outcome.ts), from every way the
// server words a result.
import { describe, expect, it } from 'vitest'
import { outcomeIcon } from './outcome'

describe('outcomeIcon', () => {
  it('ticks a pass, however it is written', () => {
    expect(outcomeIcon('Passed')).toBe('lucide-check')
    expect(outcomeIcon('passed')).toBe('lucide-check')
  })

  it('crosses a fail, however it is written', () => {
    for (const value of ['Failed', 'failed', 'Not passed', 'not_passed', 'not passed']) {
      expect(outcomeIcon(value)).toBe('lucide-x')
    }
  })

  it('follows a percentage result by whether it passed', () => {
    expect(outcomeIcon({ status: 'percentage', passed: true })).toBe('lucide-check')
    expect(outcomeIcon({ status: 'percentage', passed: false })).toBe('lucide-x')
    expect(outcomeIcon({ status: 'not_passed' })).toBe('lucide-x')
  })

  it('has no icon for anything else', () => {
    for (const value of ['Awaiting grading', 'reopened', '', null, undefined, { status: 'percentage' }]) {
      expect(outcomeIcon(value)).toBeNull()
    }
  })
})
