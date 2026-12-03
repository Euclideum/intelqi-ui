// What the app shell offers the parts inside it.
import type { InjectionKey, Ref } from 'vue'

export interface ShellContext {
  /** Whether the sidebar is narrowed to its icons (wide screens only). */
  collapsed: Readonly<Ref<boolean>>
  /** Closes the full screen menu on phones; nothing on wide screens. */
  closeNav: () => void
  /** Narrows the sidebar to its icons, or widens it again. */
  toggle: () => void
}

export const shellKey: InjectionKey<ShellContext> = Symbol('shell')
