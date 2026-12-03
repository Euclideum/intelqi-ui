// @vitest-environment jsdom
// The app's select (UiSelect.vue): options as strings or objects, empty and
// numeric values, the option's own value given back, and the label tied to
// the field.
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { SelectRoot } from 'reka-ui'
import UiSelect from './UiSelect.vue'

// The key the headless select was given for the chosen option.
const chosenKey = (wrapper: ReturnType<typeof mount>) => (wrapper.findComponent(SelectRoot).props() as { modelValue?: unknown }).modelValue

const options = [{ label: 'Any', value: '' }, { label: 'Draft', value: 'Draft' }, 'Published', { label: 'Seven', value: 7 }, { label: 'Skipped', value: null }]

describe('UiSelect', () => {
  it('keys the chosen option by its place, an empty value included', () => {
    const wrapper = mount(UiSelect, { props: { modelValue: '', options } })
    expect(chosenKey(wrapper)).toBe('0')
  })

  it('matches a number and its text alike', () => {
    const wrapper = mount(UiSelect, { props: { modelValue: '7', options } })
    expect(chosenKey(wrapper)).toBe('3')
  })

  it('shows the placeholder when nothing matches', () => {
    const wrapper = mount(UiSelect, { props: { modelValue: 'Gone', options, placeholder: 'Choose' } })
    expect(chosenKey(wrapper)).toBe('')
    expect(wrapper.text()).toContain('Choose')
  })

  it('gives back the option\'s own value, not its place', async () => {
    const wrapper = mount(UiSelect, { props: { modelValue: '', options } })
    wrapper.findComponent(SelectRoot).vm.$emit('update:modelValue', '2')
    wrapper.findComponent(SelectRoot).vm.$emit('update:modelValue', '3')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Published'], [7]])
  })

  it('does not report choosing the option already chosen', () => {
    const wrapper = mount(UiSelect, { props: { modelValue: 'Draft', options } })
    wrapper.findComponent(SelectRoot).vm.$emit('update:modelValue', '1')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('ties its label to the field and shows an error under it', () => {
    const wrapper = mount(UiSelect, { props: { modelValue: '', options, label: 'Status', error: 'Required.' } })
    const label = wrapper.find('label')
    const trigger = wrapper.find('button')
    expect(label.text()).toContain('Status')
    expect(label.attributes('for')).toBe(trigger.attributes('id'))
    expect(trigger.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('[role="alert"]').text()).toBe('Required.')
  })
})
