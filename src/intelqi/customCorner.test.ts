// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { magneticOn, setMagnetic } from './magnetic'
import { motionReduced, setMotionReduced } from './motion'
import { navCentred } from './shell/navPlacement'
import { applyCustomCorner, cardsPerRow, finish, followCustomCorner, headings, isCustomised, resetCustomCorner } from './customCorner'
import { greyIntensity } from './greys'

const root = () => document.documentElement.dataset

afterEach(() => {
  resetCustomCorner()
  window.localStorage.clear()
})

describe('Custom corner', () => {
  it('starts in the standard look: tiles, floating, the delay on', () => {
    applyCustomCorner()
    expect(isCustomised()).toBe(false)
    expect(root()).toMatchObject({ finish: 'tiles', side: 'floating', iconDelay: 'on', headings: 'bold', cards: '3' })
  })

  it('puts each choice on the page and keeps it in the browser', () => {
    finish.set('soft')
    headings.set('light')
    cardsPerRow.set('4')
    expect(root()).toMatchObject({ finish: 'soft', headings: 'light', cards: '4' })
    expect(window.localStorage.getItem('intelqi-theme:finish')).toBe('"soft"')
    expect(isCustomised()).toBe(true)
  })

  it('keeps magnetic buttons off until they are turned on', () => {
    expect(magneticOn.value).toBe(false)
    setMagnetic(true)
    expect(window.localStorage.getItem('intelqi-theme:magnetic')).toBe('true')
    expect(isCustomised()).toBe(true)
    resetCustomCorner()
    expect(magneticOn.value).toBe(false)
    expect(isCustomised()).toBe(false)
  })

  it('brings back the standard look in one step', () => {
    finish.set('soft')
    setMotionReduced(true)
    expect(document.documentElement.dataset.motion).toBe('reduced')
    navCentred.value = false
    resetCustomCorner()
    expect(isCustomised()).toBe(false)
    expect(motionReduced.value).toBe(false)
    expect(document.documentElement.dataset.motion).toBeUndefined()
    expect(navCentred.value).toBe(true)
    expect(root().finish).toBe('tiles')
  })

  it('takes up choices made in another tab (the desk) without writing them back', () => {
    applyCustomCorner()
    const stop = followCustomCorner()
    const changed = (key: string, value: unknown) => {
      window.localStorage.setItem(`intelqi-theme:${key}`, JSON.stringify(value))
      window.dispatchEvent(new StorageEvent('storage', { key: `intelqi-theme:${key}`, newValue: JSON.stringify(value), storageArea: window.localStorage }))
    }
    changed('finish', 'soft')
    changed('reduceMotion', true)
    changed('navCentred', false)
    changed('greyIntensity', 120)
    expect(finish.current.value).toBe('soft')
    expect(root()).toMatchObject({ finish: 'soft', motion: 'reduced' })
    expect(motionReduced.value).toBe(true)
    expect(navCentred.value).toBe(false)
    expect(greyIntensity.value).toBe(120)
    stop()
    changed('finish', 'white')
    expect(finish.current.value).toBe('soft')
  })
})
