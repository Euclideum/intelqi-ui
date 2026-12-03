// @vitest-environment jsdom
// The shared list pattern (docs/ui-guidelines.md): the toolbar's debounced
// search, chips with Clear, the remembered layout, colour blocks, the
// compact list state and the form row with its info tip.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { boot } from '../../lib/boot'
import { dateTile } from '../../lib/format'
import FormRow from '../../UiFormRow.vue'
import { COLOURS, colourClass, colourFor } from './colours'
import ListState from './ListState.vue'
import ListToolbar from './ListToolbar.vue'
import { useListLayout } from './useListLayout'

// jsdom has no media queries; the shared screen size reads one on import.
vi.hoisted(() => {
  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  }
})

afterEach(() => {
  vi.useRealTimers()
  window.localStorage.clear()
})

describe('ListToolbar', () => {
  it('sends trimmed search text after a pause in typing', async () => {
    vi.useFakeTimers()
    const wrapper = mount(ListToolbar, { props: { search: '', 'onUpdate:search': (value: string) => wrapper.setProps({ search: value }) } })
    await wrapper.find('input[type="search"]').setValue('  safety   rules ')
    expect(wrapper.emitted('update:search')).toBeUndefined()
    vi.advanceTimersByTime(300)
    await nextTick()
    expect(wrapper.emitted('update:search')?.[0]).toEqual(['safety rules'])
  })

  it('shows each active filter as a removable chip, with Clear', async () => {
    const wrapper = mount(ListToolbar, {
      props: { chips: [{ key: 'kind', label: 'Kind: PDF' }, { key: 'course', label: 'Course: Safety' }] },
    })
    const chips = wrapper.find('[data-active-filters]')
    expect(chips.text()).toContain('Kind: PDF')
    expect(chips.text()).toContain('Course: Safety')
    await chips.find('button[aria-label="Remove filter: Kind: PDF"]').trigger('click')
    expect(wrapper.emitted('remove')?.[0]).toEqual(['kind'])
    await chips.find('[data-clear-filters]').trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
  })

  it('draws no chip row without active filters', () => {
    const wrapper = mount(ListToolbar, { props: { chips: [] } })
    expect(wrapper.find('[data-active-filters]').exists()).toBe(false)
  })
})

describe('useListLayout', () => {
  it('starts from the default and remembers the choice in this browser', async () => {
    const first = useListLayout('test-list', 'cards')
    expect(first.value).toBe('cards')
    first.value = 'table'
    await nextTick()
    expect(useListLayout('test-list', 'cards').value).toBe('table')
  })

  it('ignores an unknown stored value', () => {
    window.localStorage.setItem('successlms:layout:odd', 'mosaic')
    expect(useListLayout('odd', 'table').value).toBe('table')
  })
})

describe('colour blocks', () => {
  it('maps a named colour, and unknown names to gray', () => {
    expect(colourClass('Blue')).toContain('bg-surface-blue-2')
    expect(colourClass('Nope')).toBe(colourClass('Gray'))
    expect(COLOURS).toHaveLength(12)
  })

  it('gives a record the same colour every time', () => {
    expect(colourFor('data-privacy-bootcamp')).toBe(colourFor('data-privacy-bootcamp'))
    expect(colourFor('x')).not.toBe(colourClass('Gray'))
  })
})

describe('dateTile', () => {
  it('gives the day of the month and the short month name', () => {
    boot.lang = 'en-GB'
    expect(dateTile('2026-10-29')).toEqual({ day: '29', month: 'Oct' })
    expect(dateTile(null)).toBeNull()
  })
})

describe('ListState', () => {
  it('shows one line and the action for an empty list', () => {
    const wrapper = mount(ListState, { props: { text: 'No assignments.' }, slots: { default: '<button>New assignment</button>' } })
    expect(wrapper.text()).toContain('No assignments.')
    expect(wrapper.text()).toContain('New assignment')
    expect(wrapper.attributes('role')).toBeUndefined()
  })

  it('announces an error and offers Retry', async () => {
    const wrapper = mount(ListState, { props: { kind: 'error', text: 'Failed to load courses.' } })
    expect(wrapper.attributes('role')).toBe('alert')
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })
})

describe('FormRow', () => {
  it('puts help in the info tip, not under the label', async () => {
    const wrapper = mount(FormRow, { props: { label: 'Visitor access', help: 'Public pages for visitors.' }, slots: { default: '<input id="visitor" />' } })
    await nextTick()
    expect(wrapper.find('label').attributes('for')).toBe('visitor')
    expect(wrapper.find('button[aria-label="About Visitor access"]').exists()).toBe(true)
    expect(wrapper.find('[data-form-row-note]').exists()).toBe(false)
  })

  it('shows a short state note when given', () => {
    const wrapper = mount(FormRow, { props: { label: 'Sign-up category', note: 'Requires self sign-up.' } })
    expect(wrapper.find('[data-form-row-note]').text()).toBe('Requires self sign-up.')
  })
})
