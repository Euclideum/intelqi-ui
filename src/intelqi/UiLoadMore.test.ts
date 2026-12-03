// @vitest-environment jsdom
// The list end that loads the next page by itself (UiLoadMore.vue): it asks
// once the marker comes into view, never while a page loads, again while the
// list is not full, and stops with a button when a page brings nothing new
// or fails.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiLoadMore from './UiLoadMore.vue'

class FakeObserver {
  static last: FakeObserver | null = null
  constructor(private readonly callback: (entries: { isIntersecting: boolean }[]) => void) {
    FakeObserver.last = this
  }
  observe() {}
  disconnect() {}
  show(isIntersecting = true) {
    this.callback([{ isIntersecting }])
  }
}

beforeEach(() => {
  FakeObserver.last = null
  vi.stubGlobal('IntersectionObserver', FakeObserver)
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => {
    run(0)
    return 0
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('UiLoadMore', () => {
  it('asks for the next page when the marker comes into view', () => {
    const wrapper = mount(UiLoadMore, { props: { hasMore: true, count: 24 } })
    FakeObserver.last!.show()
    expect(wrapper.emitted('more')).toHaveLength(1)
  })

  it('does not ask while a page is loading, and asks again when it lands with more rows', async () => {
    const wrapper = mount(UiLoadMore, { props: { hasMore: true, count: 24 } })
    FakeObserver.last!.show()
    await wrapper.setProps({ loading: true })
    FakeObserver.last!.show()
    expect(wrapper.emitted('more')).toHaveLength(1)
    expect(wrapper.find('[data-loading-more]').exists()).toBe(true)
    await wrapper.setProps({ loading: false, count: 48 })
    FakeObserver.last!.show()
    expect(wrapper.emitted('more')).toHaveLength(2)
  })

  it('stops when a page brings nothing new and offers a button', async () => {
    const wrapper = mount(UiLoadMore, { props: { hasMore: true, count: 24 } })
    FakeObserver.last!.show()
    await wrapper.setProps({ loading: true })
    await wrapper.setProps({ loading: false, count: 24 })
    FakeObserver.last!.show()
    expect(wrapper.emitted('more')).toHaveLength(1)
    const button = wrapper.find('[data-load-more]')
    expect(button.text()).toBe('Load more')
    await button.trigger('click')
    expect(wrapper.emitted('more')).toHaveLength(2)
  })

  it('shows Retry after a failed page and does not ask by itself', async () => {
    const wrapper = mount(UiLoadMore, { props: { hasMore: true, count: 24, failed: true } })
    FakeObserver.last!.show()
    expect(wrapper.emitted('more')).toBeUndefined()
    expect(wrapper.find('[data-load-more]').text()).toBe('Retry')
  })

  it('draws nothing once every page is shown', async () => {
    const wrapper = mount(UiLoadMore, { props: { hasMore: false } })
    await nextTick()
    expect(wrapper.find('[data-load-more-area]').exists()).toBe(false)
  })
})
