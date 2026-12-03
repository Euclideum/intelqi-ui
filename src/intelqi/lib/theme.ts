// Light, dark or follow device. The library's
// useColorScheme is the theme writer; it reads browser storage without a
// guard, so when storage is blocked (private browsing) a small stand-in
// starts in light mode and keeps a choice for the current page only (BR-4).
// With nothing chosen yet, the page starts light (index.html saves it).
import { computed, readonly, ref, type Ref } from 'vue'
import { useColorScheme } from '../../composables/useColorScheme'

export type ThemeChoice = 'light' | 'dark' | 'system'

interface Theme {
  choice: Readonly<Ref<ThemeChoice>>
  setChoice: (choice: ThemeChoice) => void
  /** Whether the page is painted dark right now, with `system` resolved. */
  dark: Readonly<Ref<boolean>>
  /** Switches to the opposite of what is on screen. */
  toggle: () => void
}

// Checked once a page: the check writes to storage, which every other tab
// of the site hears about, so it is not repeated on each use.
let storageWorks: boolean | null = null
function storageAvailable(): boolean {
  if (storageWorks !== null) return storageWorks
  try {
    const key = 'intelqi:storage-check'
    window.localStorage.setItem(key, '1')
    window.localStorage.removeItem(key)
    storageWorks = true
  } catch {
    storageWorks = false
  }
  return storageWorks
}

let fallback: Theme | null = null

function pageOnlyTheme(): Theme {
  if (fallback) return fallback
  const choice = ref<ThemeChoice>('light')
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const dark = ref(false)
  const apply = () => {
    dark.value = choice.value === 'dark' || (choice.value === 'system' && media.matches)
    document.documentElement.setAttribute('data-theme', dark.value ? 'dark' : 'light')
  }
  media.addEventListener('change', apply)
  const setChoice = (value: ThemeChoice) => {
    choice.value = value
    apply()
  }
  fallback = {
    choice: readonly(choice),
    setChoice,
    dark: readonly(dark),
    toggle: () => setChoice(dark.value ? 'light' : 'dark'),
  }
  return fallback
}

// A theme picked in another tab (another of the app's, or the desk's
// Settings, which keeps it under the same key) is taken up here at once.
//
// What is taken up is what storage holds now, not the value the event
// carried. Setting the theme also writes it to storage, and a tab in the
// background hears of changes late: were it to set the value of an old
// event after the theme had moved on (the switch pressed a few times
// quickly), it would write that old value back, the other tabs would take
// it up in turn, and the theme would flip by itself. The value in storage is
// the last one chosen, so setting it writes nothing new and nothing echoes.
let following = false
function followOtherTabs(current: Readonly<Ref<ThemeChoice>>, setColorScheme: (choice: ThemeChoice) => void) {
  if (following) return
  following = true
  window.addEventListener('storage', (event) => {
    if (event.storageArea !== window.localStorage || (event.key !== 'theme' && event.key !== null)) return
    let stored: string | null = null
    try {
      stored = window.localStorage.getItem('theme')
    } catch {
      return
    }
    if ((stored === 'light' || stored === 'dark' || stored === 'system') && stored !== current.value) setColorScheme(stored)
  })
}

export function useTheme(): Theme {
  if (!storageAvailable()) return pageOnlyTheme()
  const { colorScheme, resolvedColorScheme, setColorScheme, toggleColorScheme } = useColorScheme()
  followOtherTabs(colorScheme, setColorScheme)
  return {
    choice: colorScheme,
    setChoice: setColorScheme,
    dark: computed(() => resolvedColorScheme.value === 'dark'),
    toggle: toggleColorScheme,
  }
}

// D switches between light and dark from anywhere in the app. Not while
// typing (a field, an editor, a select), nor in an open menu or list, where
// a letter jumps to the entry that starts with it; not with Ctrl, Alt, Cmd
// or Shift held (the browser's own shortcuts, a capital D), and not while
// the key repeats.
const TYPING = 'input, textarea, select, [role="textbox"], [role="combobox"], [role="searchbox"], [role="menu"], [role="listbox"], [role="tree"], [role="grid"]'
let shortcutInstalled = false
export function installThemeShortcut(): void {
  if (shortcutInstalled) return
  shortcutInstalled = true
  const theme = useTheme()
  window.addEventListener('keydown', (event) => {
    if (event.code !== 'KeyD' || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.repeat || event.isComposing || event.defaultPrevented) return
    const target = event.target instanceof HTMLElement ? event.target : null
    if (target && (target.isContentEditable || target.closest(TYPING))) return
    theme.toggle()
  })
}
