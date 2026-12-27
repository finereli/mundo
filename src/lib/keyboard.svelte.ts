// Whether the phone's keyboard is up, and how tall it is. No browser says
// so directly on every phone, so we go by the visible height: with the same
// width, a page that got much shorter has a keyboard under it. The math
// keypad (components/Keypad.svelte) takes the keyboard's place, so it's as
// tall as the keyboard was, and it comes and goes in the same frame the
// browser resizes the page for the keyboard.
const KEY = 'mundo.keyboard' // its height on this device
const LEAST = 120 // an address bar sliding away is about half of this

class Keyboard {
  width = $state(innerWidth)
  full = $state(0) // the visible height with no keyboard
  tall = $state(Number(localStorage.getItem(KEY)) || 0) // upright; 0 until we've seen one
  #now = 0
  #waiting = new Set<() => void>()

  constructor() {
    this.#read()
    ;(window.visualViewport ?? window).addEventListener('resize', () => {
      this.#read()
      for (const f of [...this.#waiting]) f()
    })
  }
  #read() {
    const h = Math.round(window.visualViewport?.height ?? innerHeight)
    if (innerWidth !== this.width) this.full = 0 // they turned the phone
    this.width = innerWidth
    this.#now = h
    this.full = Math.max(this.full, h)
    if (this.up && this.full > this.width) {
      this.tall = this.full - h
      localStorage.setItem(KEY, String(this.tall))
    }
  }
  get up(): boolean {
    return this.full - this.#now > LEAST
  }
  // Calls back once the keyboard is up (or gone), in the frame the page
  // changes height. If it never happens (a phone with a real keyboard),
  // a moment later.
  until(up: boolean, then: () => void) {
    const done = () => {
      clearTimeout(timer)
      this.#waiting.delete(check)
      then()
    }
    const check = () => this.up === up && done()
    const timer = setTimeout(done, 600)
    this.#waiting.add(check)
    check()
  }
}
export const keyboard = new Keyboard()
