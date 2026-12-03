// Record screens shown inside another surface (the settings modal) drop the
// page header, the breadcrumb and the page padding, and draw a compact
// header in their pane instead. Their links keep using the router the
// surface provides (vue-router's own injection keys), so a screen needs no
// change to work on a page or embedded.
import { inject, type InjectionKey } from 'vue'

export const RECORD_EMBEDDED: InjectionKey<boolean> = Symbol('successlms-record-embedded')

export function useRecordEmbedded(): boolean {
  return inject(RECORD_EMBEDDED, false)
}
