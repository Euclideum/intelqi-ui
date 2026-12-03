// Where the sidebar's rows stand on wide screens: from the top under the
// mark, or in the middle of the space under it. A person picks it in
// Settings, Custom corner; it is kept in the browser.
import { ref } from 'vue'
import { readPreference, writePreference } from '../lib/storage'

/** Whether the sidebar's rows stand in its middle; on unless the person turned it off. */
export const navCentred = ref(readPreference<boolean>('navCentred', true))

export function setNavCentred(on: boolean) {
  navCentred.value = on
  writePreference('navCentred', on)
}

/** Takes the choice again from the browser, as another tab left it. */
export function reloadNavCentred() {
  navCentred.value = readPreference<boolean>('navCentred', true)
}
