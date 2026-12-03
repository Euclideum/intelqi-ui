// @vitest-environment jsdom
// Where a table's values sit (columns.ts): the last column of values at the
// end, short and badge-only columns centred, the title never.
import { describe, expect, it } from 'vitest'
import { columnAlignment, compactColumns } from './columns'

type Cell = string | { badge: string }

function table(rows: Cell[][]): HTMLElement {
  const root = document.createElement('div')
  for (const cells of rows) {
    const row = document.createElement('div')
    row.dataset.slot = 'list-row'
    for (const value of cells) {
      const cell = document.createElement('div')
      cell.dataset.slot = 'list-cell'
      if (typeof value === 'string') {
        cell.textContent = value
      } else {
        const badge = document.createElement('span')
        badge.className = 'inline-flex select-none items-center rounded-full whitespace-nowrap'
        badge.textContent = value.badge
        cell.append(badge)
      }
      row.append(cell)
    }
    root.append(row)
  }
  return root
}

describe('columnAlignment', () => {
  it('ends the last labelled column and leaves the row actions out', () => {
    expect(columnAlignment(['Title', 'Kind', 'Changed', ''])).toEqual({ 'data-end-column': '3', 'data-center-columns': undefined })
  })

  it('names centred columns once each, in order, counted from one', () => {
    expect(columnAlignment(['Title', 'Score', 'Status'], [2, 1, 2])['data-center-columns']).toBe('2 3')
  })

  it('has no end column for a single column', () => {
    expect(columnAlignment(['Title'])['data-end-column']).toBeUndefined()
  })
})

describe('compactColumns', () => {
  it('finds short values, single badges and empty columns, never the title', () => {
    const root = table([
      ['A', '3', { badge: 'Ready' }, '', 'Workplace Safety Essentials'],
      ['B', '70%', { badge: 'Not ready' }, '', 'Data Privacy Fundamentals'],
    ])
    expect(compactColumns(root)).toEqual([1, 2, 3])
  })

  it('leaves a column wide once any of its cells is long', () => {
    const root = table([
      ['A', 'Remote'],
      ['B', 'Part-time'],
    ])
    expect(compactColumns(root)).toEqual([])
  })

  it('does not count a badge with other text beside it as badge-only', () => {
    const root = table([['A', 'Long words beside a badge']])
    root.querySelector('[data-slot="list-cell"]:nth-child(2)')?.append(
      Object.assign(document.createElement('span'), { className: 'inline-flex select-none rounded-full whitespace-nowrap', textContent: 'New' }),
    )
    expect(compactColumns(root)).toEqual([])
  })
})
