// Below 640 pixels (../breakpoints.ts) the small screen shell is used.
// One shared value, so components do not each listen for resizes.
import { ref } from 'vue'
import { MIDDLE, SMALL } from '../breakpoints'

const small = ref(false)
const middle = ref(false)
let listening = false

function listen() {
  if (listening || typeof window === 'undefined' || !window.matchMedia) return
  listening = true
  const query = window.matchMedia(SMALL)
  small.value = query.matches
  query.addEventListener('change', (event) => {
    small.value = event.matches
  })
  // Between phones and the sidebar layout (the logo bar at the top).
  const middleQuery = window.matchMedia(MIDDLE)
  middle.value = middleQuery.matches
  middleQuery.addEventListener('change', (event) => {
    middle.value = event.matches
  })
}

export function useScreenSize() {
  listen()
  return { isSmallScreen: small, isMiddleScreen: middle }
}
