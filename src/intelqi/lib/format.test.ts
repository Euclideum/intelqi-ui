// @vitest-environment jsdom
// F-004 dates, times and numbers (BR-19 to BR-21, AC-15, AC-16).
import { afterEach, describe, expect, it } from 'vitest'
import { boot } from './boot'
import {
  formatCount,
  formatCurrency,
  formatDate,
  formatInZone,
  formatLongDate,
  formatNumber,
  formatProgress,
  formatRating,
  utcOffset,
} from './format'

afterEach(() => {
  boot.lang = 'en'
  boot.date_format = 'dd-mm-yyyy'
})

describe('format', () => {
  it('uses the site date format (BR-19)', () => {
    expect(formatDate('2026-03-07')).toBe('07-03-2026')
    boot.date_format = 'mm/dd/yyyy'
    expect(formatDate('2026-03-07')).toBe('03/07/2026')
    expect(formatDate(null)).toBe('')
  })

  it('names months and days in the person language (BR-19)', () => {
    boot.lang = 'de'
    expect(formatLongDate('2026-03-07')).toContain('März')
  })

  it('shows the offset in force on each date (AC-15)', () => {
    expect(utcOffset('2026-07-01T12:00:00Z', 'Europe/Berlin')).toBe('UTC+02:00')
    expect(utcOffset('2026-01-15T12:00:00Z', 'Europe/Berlin')).toBe('UTC+01:00')
    expect(utcOffset('2026-01-15T12:00:00Z', 'Asia/Kolkata')).toBe('UTC+05:30')
    expect(formatInZone('2026-07-01T12:00:00Z', 'Europe/Berlin')).toContain('(Europe/Berlin, UTC+02:00)')
  })

  it('shows an unknown stored zone as stored, without an offset', () => {
    expect(formatInZone('2026-07-01T12:00:00Z', 'Somewhere/Old')).toMatch(/\(Somewhere\/Old\)$/)
  })

  it('shows course figures as F-022 BR-11 asks (AC-16, AC-17)', () => {
    expect(formatCount(999)).toBe('999')
    expect(formatCount(1000)).toBe('1k')
    expect(formatCount(1560)).toBe('1.5k')
    expect(formatCount(12340)).toBe('12.3k')
    expect(formatRating(4.26)).toBe('4.3')
    expect(formatRating(4.25)).toBe('4.3')
    expect(formatProgress(99.6)).toBe(99)
    expect(formatProgress(140)).toBe(100)
  })

  it('formats numbers and amounts for the person language (AC-16)', () => {
    boot.lang = 'fr'
    expect(formatNumber(1234.5).replace(/\s/g, ' ')).toBe('1 234,5')
    expect(formatCurrency(10, 'EUR')).toContain('€')
    boot.lang = 'en'
    expect(formatNumber(1234.5)).toBe('1,234.5')
  })
})
