// Dates, times and numbers for the active language (F-004 BR-19 to BR-21).
// Uses the browser's internationalisation support, so every language is
// covered without loading locale files.
import { boot } from './boot'
import { __ } from './i18n'

type DateInput = string | number | Date | null | undefined

function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === '') return null
  if (value instanceof Date) return value
  // Server values ("2026-10-13 09:30:00") are in the site timezone; plain
  // dates are read as calendar days.
  const text = String(value).trim().replace(' ', 'T')
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T00:00:00` : text)
  return Number.isNaN(date.getTime()) ? null : date
}

export function language(): string {
  try {
    return Intl.getCanonicalLocales(boot.lang || 'en')[0]
  } catch {
    return 'en'
  }
}

// Site date format, for example "dd-mm-yyyy" or "mm/dd/yyyy" (BR-19).
export function formatDate(value: DateInput, pattern = boot.date_format || 'dd-mm-yyyy'): string {
  const date = toDate(value)
  if (!date) return ''
  const parts: Record<string, string> = {
    dd: String(date.getDate()).padStart(2, '0'),
    mm: String(date.getMonth() + 1).padStart(2, '0'),
    yyyy: String(date.getFullYear()),
  }
  return pattern.replace(/dd|mm|yyyy/g, (token) => parts[token])
}

// Month and year in the person's language, for career dates (S-004).
export function formatMonthYear(value: DateInput): string {
  const date = toDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat(language(), { month: 'short', year: 'numeric' }).format(date)
}

// Day of the month and short month name, for date tiles on cards.
export function dateTile(value: DateInput): { day: string; month: string } | null {
  const date = toDate(value)
  if (!date) return null
  return { day: String(date.getDate()), month: new Intl.DateTimeFormat(language(), { month: 'short' }).format(date) }
}

// A long date with month and day names in the person's language (BR-19).
export function formatLongDate(value: DateInput): string {
  const date = toDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat(language(), { dateStyle: 'full' }).format(date)
}

function isKnownZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone })
    return true
  } catch {
    return false
  }
}

// A moment shown in a record's own timezone, with the zone's name and the
// offset in force on that date (BR-20). An unknown stored zone is shown as
// stored, without an offset.
export function formatInZone(value: DateInput, zone: string): string {
  const date = toDate(value)
  if (!date) return ''
  if (!zone || !isKnownZone(zone)) {
    const text = new Intl.DateTimeFormat(language(), { dateStyle: 'medium', timeStyle: 'short' }).format(date)
    return zone ? `${text} (${zone})` : text
  }
  const text = new Intl.DateTimeFormat(language(), {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: zone,
  }).format(date)
  return `${text} (${zone}, ${utcOffset(date, zone)})`
}

// "UTC+01:00" style offset of a zone on a given date (daylight saving aware).
export function utcOffset(value: DateInput, zone: string): string {
  const date = toDate(value)
  if (!date || !isKnownZone(zone)) return ''
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  const minutes = Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000)
  const sign = minutes < 0 ? '-' : '+'
  const absolute = Math.abs(minutes)
  return `UTC${sign}${String(Math.floor(absolute / 60)).padStart(2, '0')}:${String(absolute % 60).padStart(2, '0')}`
}

// Counts and amounts in the person's language, never a fixed locale (BR-21).
export function formatNumber(value: number | null | undefined, options?: Intl.NumberFormatOptions): string {
  if (value === null || value === undefined || Number.isNaN(value)) return ''
  return new Intl.NumberFormat(language(), options).format(value)
}

// Course figures (F-022 BR-11): below 1,000 in full; from 1,000 in thousands
// with one decimal rounded down and a trailing zero decimal dropped.
export function formatCount(value: number | null | undefined): string {
  const count = Math.max(0, Math.floor(Number(value) || 0))
  if (count < 1000) return formatNumber(count)
  const thousands = Math.floor(count / 100) / 10
  return `${formatNumber(thousands, { maximumFractionDigits: 1 })}k`
}

// Average rating with one decimal, rounded half up (F-022 BR-11).
export function formatRating(value: number | null | undefined): string {
  if (value === null || value === undefined) return ''
  return formatNumber(Math.round(Number(value) * 10 + Number.EPSILON) / 10, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

// Progress as a whole percentage rounded down, never above 100 (F-022 BR-11).
export function formatProgress(value: number | null | undefined): number {
  return Math.min(100, Math.max(0, Math.floor(Number(value) || 0)))
}

export function formatCurrency(value: number | null | undefined, currency: string): string {
  if (value === null || value === undefined || Number.isNaN(value)) return ''
  try {
    return new Intl.NumberFormat(language(), { style: 'currency', currency }).format(value)
  } catch {
    return `${formatNumber(value)} ${currency}`
  }
}

/** A count with its noun in the singular or plural form, both translated
 * by the caller: plural(1, __('{0} unit'), __('{0} units')). */
export function countLabel(value: number, one: string, many: string): string {
  return (value === 1 ? one : many).replace('{0}', formatNumber(value))
}

// The course learner count as shown to people (C-030 R-15): exact under 50;
// from 50 to 999 rounded down to a multiple of 50, and from 1,000 to a
// multiple of 100, marked as "more than". Zero is not shown (empty text).
export function roundedLearnerCount(value: number | null | undefined): { value: number; moreThan: boolean } {
  const count = Math.max(0, Math.floor(Number(value) || 0))
  if (count < 50) return { value: count, moreThan: false }
  const step = count < 1000 ? 50 : 100
  return { value: Math.floor(count / step) * step, moreThan: true }
}

export function formatLearnerCount(value: number | null | undefined): string {
  const rounded = roundedLearnerCount(value)
  if (!rounded.value) return ''
  return rounded.moreThan ? `${formatCount(rounded.value)}+` : formatCount(rounded.value)
}

// The same figures for a rolling number (UiNumber): the value to roll to,
// with what follows it and how to write it, so it reads exactly as the
// matching format function writes it.
export interface Figure {
  value: number
  suffix: string
  format?: { minimumFractionDigits?: number; maximumFractionDigits?: number }
}

/** formatCount's figure: "940", "1.2k". */
export function countFigure(value: number | null | undefined): Figure {
  const count = Math.max(0, Math.floor(Number(value) || 0))
  if (count < 1000) return { value: count, suffix: '' }
  return { value: Math.floor(count / 100) / 10, suffix: 'k', format: { maximumFractionDigits: 1 } }
}

/** formatRating's figure: one decimal, rounded half up; null when there is none. */
export function ratingFigure(value: number | null | undefined): Figure | null {
  if (value === null || value === undefined) return null
  return {
    value: Math.round(Number(value) * 10 + Number.EPSILON) / 10,
    suffix: '',
    format: { minimumFractionDigits: 1, maximumFractionDigits: 1 },
  }
}

/** formatLearnerCount's figure: "40", "250+", "1.2k+"; null when it is not shown. */
export function learnerFigure(value: number | null | undefined): Figure | null {
  const rounded = roundedLearnerCount(value)
  if (!rounded.value) return null
  const figure = countFigure(rounded.value)
  return { ...figure, suffix: figure.suffix + (rounded.moreThan ? '+' : '') }
}

// What the shown learner count means, for screen readers (C-030 R-15).
export function learnerCountLabel(value: number | null | undefined): string {
  const rounded = roundedLearnerCount(value)
  if (rounded.moreThan) return __('More than {0} learners', [formatNumber(rounded.value)])
  return countLabel(rounded.value, __('{0} learner'), __('{0} learners'))
}
