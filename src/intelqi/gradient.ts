// The accent gradient, a little different on every button: each element that
// wears it (a primary pill, a solid button, a chip that is on, the chosen tab
// of a switch) gets its own angle when it appears, kept for as long as it is
// on the page, so they read as one family without being copies.
// Parts that must share one gradient (the two halves of a split pill) sit in
// a data-gradient-group, which takes the variation for both.
const WEARERS = [
  '.ui-gradient',
  '.inline-flex.items-center.justify-center.gap-2.transition-colors.shrink-0.bg-surface-gray-10',
  '[data-slot="tab-buttons"] [data-slot="tab-indicator"]',
].join(', ')

function vary(element: Element) {
  const target = element.closest<HTMLElement>('[data-gradient-group]') ?? (element as HTMLElement)
  if (target.style.getPropertyValue('--grad-angle')) return
  target.style.setProperty('--grad-angle', `${Math.round(30 + Math.random() * 300)}deg`)
}

function scan(node: Element) {
  if (node.matches(WEARERS)) vary(node)
  node.querySelectorAll(WEARERS).forEach(vary)
}

/** Varies the accent gradient on every element that wears it, now and as they arrive. */
export function installGradients(root: Document = document) {
  scan(root.body)
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes') {
        const element = record.target as Element
        if (element.matches?.(WEARERS)) vary(element)
        continue
      }
      for (const node of Array.from(record.addedNodes)) if (node instanceof Element) scan(node)
    }
  }).observe(root.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })
}
