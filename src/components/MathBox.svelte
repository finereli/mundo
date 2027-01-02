<script lang="ts">
  // The message box for math courses: text and math in one box (lib/mathedit.ts).
  // Two hidden fields take the keyboard, since a phone only opens one for a
  // real field. While they type text, the text field holds the message's
  // text, each run of math as one character, so the phone's autocorrect and
  // suggestions work on their words; whatever it changes comes back into
  // the message. While they type math, the math field has autocorrect off,
  // and whatever changes in it becomes typing or backspaces. Eli found a
  // box with no autocorrect at all hard to write text in. On a phone we
  // move between the fields only when they type a letter (sync), since
  // Android opens a new field's keyboard on its letters, and someone
  // typing numbers had to go back to them each time.
  // All three are textareas, never one-line inputs: in an input an Android
  // keyboard has a key for the next field where return should be, and that
  // key took the focus to another of our hidden fields.
  // On a computer it's all done from the keyboard: a number or / starts math.
  // On a phone nothing they type starts math, only ∑, which takes in the
  // formula they've just typed (MathDoc.absorb), or a tap on a formula. Both open our own keypad in the keyboard's place (Keypad.svelte).
  // The focus then goes to a third hidden field whose inputmode is none, so
  // the phone puts its keyboard away but the box still has the focus (and a
  // real keyboard still types). The keypad waits for the phone's keyboard to
  // be gone before it shows, and stays until that keyboard is back, so one
  // takes the other's place in a single frame (lib/keyboard.svelte.ts).
  import { MathDoc } from '../lib/mathedit'
  import { keyboard } from '../lib/keyboard.svelte'

  let {
    value = $bindable(''),
    on = $bindable(false),
    pad = $bindable(false),
    placeholder = '',
    letters = [],
    quoted,
    onenter,
  }: { value?: string; on?: boolean; pad?: boolean; placeholder?: string; letters?: string[]; quoted?: () => string | undefined; onenter?: () => void } = $props()

  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches
  function read(text: string) {
    const doc = MathDoc.parse(text)
    doc.manual = touch
    return doc
  }
  let d = read(value)
  let written = value
  let html = $state('')
  let focused = $state(false)
  let tf = $state<HTMLTextAreaElement>()
  let mf = $state<HTMLTextAreaElement>()
  let pf = $state<HTMLTextAreaElement>()
  let box = $state<HTMLElement>()
  // They're typing on the keypad. While the two keyboards change places,
  // this is ahead of pad, which says whether the keypad is on the screen.
  let typingPad = false
  const field = (e: Element | null) => !!e && (e === tf || e === mf || e === pf)

  const CARET = '<span class="caret"></span>'
  const SENT = '\u200b\u200b'
  let lastT = ''
  let lastM = SENT
  let composing = false
  let moving = false // we're changing a field ourselves: what it reports isn't typing

  function show(letter = false) {
    html = d.empty ? (focused ? CARET : '') + `<span class="hint">${placeholder}</span>` : d.draw(CARET)
    on = d.inMath || typingPad
    written = d.toString()
    value = written
    sync(letter)
    // Keep the fields at the caret, so the phone scrolls to where we type.
    requestAnimationFrame(() => {
      const c = box?.querySelector('.caret')
      if (!c || !box) return
      const r = c.getBoundingClientRect()
      const b = box.getBoundingClientRect()
      for (const f of [tf, mf, pf]) {
        if (!f) continue
        f.style.left = `${r.left - b.left + box.scrollLeft}px`
        f.style.top = `${r.top - b.top + box.scrollTop}px`
      }
      // Scroll the box alone to the caret: scrollIntoView moves the page too.
      if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom + 4
      else if (r.top < b.top) box.scrollTop -= b.top - r.top + 4
    })
  }
  // The field for the mode we're in has the focus, and the text field
  // matches the message. On a phone a field keeps the focus into the other
  // mode until they type a letter, when the keyboard is on its letters
  // anyway. Until then, either field can hold the filler onMath reads.
  function sync(letter = false) {
    if (!tf || !mf || typingPad) return
    const at = document.activeElement
    const had = at === tf || at === mf
    const want = d.inMath ? mf : tf
    const stay = touch && had && at !== want && !letter
    if (d.inMath) {
      if (had && !stay) {
        // Even in the middle of a word: autocorrect would turn sqrt into sort.
        if (at !== mf) go(mf)
      } else if (stay) {
        // What they've typed in math stays in the field, since the keyboard
        // may come back to it (two spaces into a full stop).
        if (!composing && !tf.value.startsWith(SENT)) tf.value = SENT
        lastM = tf.value
      }
      return
    }
    const m = d.mirror()
    // A word being composed stays as it is, unless it began in math and the
    // field still holds the filler: then the keyboard starts it afresh,
    // which it does when the focus leaves and comes back.
    if (composing) {
      if (tf.value === m) lastT = m
      if (tf.value === lastT) return
      go(mf)
      go(tf)
    }
    if (tf.value !== m) tf.value = m
    lastT = m
    if (stay) return
    const r = d.sel
    const from = r ? r.from : d.cur.i
    const to = r ? r.to : d.cur.i
    if (tf.selectionStart !== from || tf.selectionEnd !== to) tf.setSelectionRange(from, to, d.cur.i === from ? 'backward' : 'forward')
    if (had && at !== tf) go(tf)
  }
  // Leaving a field finishes the word being composed in it.
  function go(f: HTMLTextAreaElement) {
    if (f !== tf) f.value = lastM = SENT
    moving = true
    f.focus()
    moving = composing = false
  }
  // A new value from outside (sent and cleared, or put back after a failed
  // send) starts the box again from it.
  $effect(() => {
    if (value !== written) {
      d = read(value)
      show()
    }
  })
  $effect(() => {
    if (tf) show()
  })

  // Text: whatever changed in the field changes in the message, a typed
  // letter or a whole word autocorrect replaced.
  function onText() {
    const a = lastT
    const b = tf!.value
    let p = 0
    while (p < a.length && p < b.length && a[p] === b[p]) p++
    let s = 0
    while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++
    const gone = a.slice(p, a.length - s)
    const added = b.slice(p, b.length - s)
    if (/^[0-9]$/.test(added) && (!gone || d.sel)) {
      // A number may start math (MathDoc.type).
      d.replace(p, p + gone.length, '')
      d.type(added)
    } else if (!gone && added.length === 1 && p === d.cur.i && d.takes(added)) {
      // An operator right after math goes on with it: 10 + 3.
      d.type(added)
    } else if (gone === '\ufffc' && !added && !d.sel) {
      // A backspace into a run of math goes into the math, as it does on a computer.
      d.moveTo(p + 1)
      d.back()
    } else {
      d.replace(p, p + gone.length, added)
      if (!composing) d.moveTo(tf!.selectionStart ?? p + added.length)
    }
    lastT = b
    show()
  }
  // Math: the field keeps a little filler and every change is typing. On a
  // phone that can be either field, and for a moment either mode (sync).
  function onMath(f: HTMLTextAreaElement, e: Event) {
    const a = lastM
    const v = f.value
    let p = 0
    while (p < a.length && p < v.length && a[p] === v[p]) p++
    let s = 0
    while (s < a.length - p && s < v.length - p && a[a.length - 1 - s] === v[v.length - 1 - s]) s++
    let gone = a.slice(p, a.length - s)
    let added = v.slice(p, v.length - s)
    // A full stop that went in before the last space replaced it.
    if (!gone && s === 1 && a.endsWith(' ') && /^[.,،]$/.test(added)) ((gone = ' '), (added += ' '))
    if (d.inMath && (/^[.,،] $/.test(added) || (gone === ' ' && /^[.,،]$/.test(added)))) {
      // The keyboard turned two spaces into ". " or ", ", in one change or
      // two: that's the second space, which steps out of math.
      d.spaced = true
      d.type(' ')
    } else {
      // A space made nothing in math, so deleting one deletes nothing.
      for (const c of gone) if (c !== ' ' || !d.inMath) d.back()
      for (const c of added) {
        if (c === '\n') newLine()
        else if (c !== '\u200b') d.type(c)
      }
    }
    lastM = v
    if (!(e as InputEvent).isComposing && ((v.length > 24 && !v.endsWith(' ')) || v.length < 2)) f.value = lastM = SENT
    show(/\p{L}/u.test(added))
  }
  // A formula is one line, so a new line ends it first.
  function newLine() {
    if (d.inMath) d.toggle()
    d.type('\n')
  }
  function oninput(e: Event) {
    // A word the phone finishes as the keypad opens is in the message already.
    if (moving || (typingPad && e.target !== pf)) return
    if (e.target === tf && !d.inMath) onText()
    else onMath(e.target as HTMLTextAreaElement, e)
  }
  // In text, the field moves and selects by itself, with whatever keys the
  // computer has for it, and onselect follows; only a step into a run of
  // math is ours. In math the field holds nothing, so every move is ours:
  // Ctrl (Option on a Mac) goes by word, Home and End (Cmd) by line.
  function onkeydown(e: KeyboardEvent) {
    onselect()
    // On a computer / starts math, and / then a space is a plain slash
    // (MathDoc.slash). A phone has ∑.
    const slashed = d.slashed
    d.slashed = null
    if (!touch && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing) {
      if (e.key === ' ' && slashed) {
        d.slashed = slashed
        d.unslash()
        e.preventDefault()
        show()
        return
      }
      // > at the start of a line copies the tutor's words to change into the
      // box (Chat.svelte, quoteKey). In math it's a >.
      const b = d.before
      if (e.key === '>' && !d.inMath && !d.sel && (!b || (b.t === 'tx' && b.c === '\n'))) {
        const text = quoted?.()
        if (text) {
          e.preventDefault()
          d.paste(text)
          show()
          return
        }
      }
      if (e.key === '/' && d.slash()) {
        e.preventDefault()
        show()
        return
      }
    }
    const dir = e.key === 'ArrowLeft' || e.key === 'Home' ? -1 : e.key === 'ArrowRight' || e.key === 'End' ? 1 : 0
    const mod = e.ctrlKey || e.metaKey
    const ours = d.inMath || e.target !== tf // the text field moves by itself, in text
    if (dir) {
      const arrow = e.key.startsWith('Arrow')
      if (!ours) {
        if (!arrow || mod || e.altKey || e.shiftKey || d.sel || (dir < 0 ? d.before : d.after)?.t !== 'math') return
        d.move(dir, 'step', false)
      } else {
        const by = arrow ? (e.metaKey ? 'line' : e.ctrlKey || e.altKey ? 'word' : 'step') : mod ? 'all' : 'line'
        d.move(dir, by, e.shiftKey)
      }
    } else if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'a') d.selectAll()
    else if (e.key === 'Delete' && ours && d.sel) d.remove()
    else if (e.key === 'Backspace') {
      // In text, the field deletes letters itself (so autocorrect can undo);
      // only a run of math before the caret is ours.
      if (!ours && (d.sel || d.before?.t !== 'math')) return
      d.back()
    } else if (e.key === 'Enter') {
      if (e.isComposing) return
      // As in the other courses' box: on a computer Enter sends and
      // Shift+Enter is a new line; on a phone return is a new line.
      if (!touch && !e.shiftKey) {
        // Sending clears the value from outside; drawing now would write
        // the old message straight back into it.
        e.preventDefault()
        onenter?.()
        return
      } else if (!ours) return
      else newLine()
    } else return
    e.preventDefault()
    show()
  }
  // The caret or the selection moved inside the text field (the arrow keys,
  // a long press, the space bar on an iPhone): move ours with it.
  function onselect() {
    if (!tf || d.inMath || composing || document.activeElement !== tf || tf.value !== lastT) return
    const { selectionStart: from, selectionEnd: to } = tf
    const r = d.sel
    if (from === (r ? r.from : d.cur.i) && to === (r ? r.to : d.cur.i)) return
    if (from === to) d.moveTo(from)
    else {
      const ends = [from, to].map((i) => ({ list: d.doc, i }))
      if (tf.selectionDirection === 'backward') ends.reverse()
      d.select(ends[0], ends[1])
    }
    show()
  }
  $effect(() => {
    document.addEventListener('selectionchange', onselect)
    return () => document.removeEventListener('selectionchange', onselect)
  })

  // Copying takes the math along as \( \), and pasting that brings it back.
  function oncopy(e: ClipboardEvent) {
    const text = d.copy()
    if (!text) return
    e.preventDefault()
    e.clipboardData?.setData('text/plain', text)
    if (e.type !== 'cut') return
    d.remove()
    show()
  }
  function onpaste(e: ClipboardEvent) {
    const text = e.clipboardData?.getData('text/plain') ?? ''
    if (!text.includes('\\(')) return
    e.preventDefault()
    d.paste(text)
    show()
  }

  // A tap puts the caret before or after whatever it landed on. With a
  // mouse, a drag or a Shift+click selects from there, a double click takes
  // the word and a triple click everything.
  let dragging = false
  // We count the presses ourselves: drawing the box again between a press
  // and its release makes the browser drop the click.
  let press = { n: 0, at: 0, x: 0, y: 0 }
  function placeBy(a: HTMLElement, x: number) {
    const r = a.getBoundingClientRect()
    d.place(Number(a.dataset.l), Number(a.dataset.i), x > r.left + r.width / 2)
  }
  function onpointerdown(e: PointerEvent) {
    d.slashed = null
    if (field(e.target as Element) || e.button) return
    e.preventDefault()
    const from = e.shiftKey ? (d.anchor ?? { ...d.cur }) : null
    // A finger often lands beside a small number, not on it: anywhere on a
    // fraction's top or bottom goes to the closest character in it.
    const t = e.target as HTMLElement
    const half = t.closest<HTMLElement>('.frac > span')
    const near = half && !half.contains(t.closest('[data-l]')) ? [...half.querySelectorAll<HTMLElement>('[data-l]')] : []
    const gap = (x: HTMLElement) => Math.abs((x.getBoundingClientRect().left + x.getBoundingClientRect().right) / 2 - e.clientX)
    const a = near.length ? near.reduce((p, q) => (gap(q) < gap(p) ? q : p)) : t.closest<HTMLElement>('[data-l]')
    if (a) placeBy(a, e.clientX)
    else d.end()
    d.anchor = from
    // The keypad stays for a tap on math, or past the end of it. A tap on
    // their words is for the phone's keyboard, once the finger lifts.
    if (typingPad && !d.inMath) {
      if (a ? a.classList.contains('mrun') : d.before?.t === 'math') d.intoMath()
      else lift = toKeyboard
    }
    // On a phone a tap on a formula opens the keypad: they're about to change it.
    if (touch && !typingPad) {
      if (a?.classList.contains('mrun')) d.intoMath()
      if (d.inMath) {
        lift = toPad
        return show()
      }
    }
    if (e.pointerType === 'mouse') {
      const again = !e.shiftKey && e.timeStamp - press.at < 500 && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5
      press = { n: again ? press.n + 1 : 1, at: e.timeStamp, x: e.clientX, y: e.clientY }
      if (press.n === 2) d.selectWord()
      else if (press.n > 2) d.selectAll()
      else {
        dragging = true
        box?.setPointerCapture(e.pointerId)
      }
    }
    focus()
    show()
  }
  function onpointermove(e: PointerEvent) {
    if (!dragging || !box) return
    // The closest character, so a drag past the end of a line still counts.
    let near: HTMLElement | null = null
    let best = Infinity
    for (const a of box.querySelectorAll<HTMLElement>('[data-l]')) {
      if (a.querySelector('[data-l]')) continue
      const r = a.getBoundingClientRect()
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right)
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)
      const far = dy * 1000 + dx
      if (far < best) ((best = far), (near = a))
    }
    if (!near) return
    const from = d.anchor ?? { ...d.cur }
    placeBy(near, e.clientX)
    d.anchor = from
    focus()
    show()
  }
  let lift: (() => void) | null = null // what a tap does once the finger lifts
  function onpointerup(e: PointerEvent) {
    dragging = false
    if (e.type === 'pointerup') lift?.()
    lift = null
  }
  function focus() {
    if (touch && field(document.activeElement)) return
    const f = d.inMath ? mf : tf
    if (f && document.activeElement !== f) go(f)
  }

  // For the ∑ button.
  function act(f: () => void) {
    d.spaced = false
    f()
    focus()
    show()
  }
  // Words from a card, on a line of their own under anything there already.
  export function add(text: string) {
    act(() => {
      d.tidy() // a formula they opened and left empty
      d.end()
      const at = d.doc.length
      d.replace(at, at, at ? '\n' : '')
      d.paste(text)
    })
    if (typingPad) toKeyboard()
  }
  // On a phone it opens the keypad, and from the keypad it goes back to
  // their words and the phone's keyboard.
  export function toggle() {
    if (!touch) return act(() => d.toggle())
    if (!typingPad) return toPad()
    if (d.inMath) d.toggle()
    toKeyboard()
  }

  // The keypad and the phone's keyboard change places.
  let back: { destroy(): void } | null = null
  function swap() {
    pad = typingPad
  }
  function toPad() {
    if (!pf) return
    typingPad = true
    d.absorb(letters)
    d.intoMath()
    const up = keyboard.up
    go(pf)
    show()
    if (up) keyboard.until(false, swap)
    else swap()
    // Android's Back puts the keypad away, as it does the keyboard, where
    // the browser lets us know about it.
    const Watcher = (window as unknown as { CloseWatcher?: new () => EventTarget & { destroy(): void } }).CloseWatcher
    if (!Watcher || back) return
    const w = new Watcher()
    w.addEventListener('close', () => {
      back = null
      if (typingPad) pf?.blur()
    })
    back = w
  }
  function toKeyboard() {
    if (!tf || !mf) return
    typingPad = false
    go(d.inMath ? mf : tf)
    show()
    keyboard.until(true, swap)
    back?.destroy()
    back = null
  }
  // The focus left the box, so the keypad goes, as a keyboard would.
  function putAway() {
    typingPad = false
    d.tidy()
    swap()
    back?.destroy()
    back = null
  }
  $effect(() => () => {
    back?.destroy()
    pad = false
  })

  // A key on the keypad (Keypad.svelte).
  export function pressKey(key: string) {
    if (!typingPad) return // the phone's keyboard is on its way
    d.slashed = null
    d.spaced = false
    if (key === 'back') d.back()
    // The next key they press starts a formula on the new line.
    else if (key === 'enter') newLine()
    // Back to words: math without the math keys felt odd.
    else if (key === 'abc') return toggle()
    else if (key === 'space') d.space()
    else {
      d.intoMath()
      if (key === 'frac') d.fraction()
      else if (key === 'square') d.square()
      else if (key === 'power') d.power()
      else if (key === 'sqrt') d.box('sqrt')
      else if (key.startsWith('letter ')) d.letter(key.slice(7))
      else d.type(key)
    }
    show()
  }
  const onfocus = () => ((focused = true), show())
  // Moving between the fields blurs one and focuses the other: only a
  // blur that leaves them all is a blur.
  const onblur = () => setTimeout(() => {
    if (field(document.activeElement)) return
    focused = false
    if (typingPad) putAway()
    show()
  })
</script>

<div class="wrap">
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="mbox" class:on class:focused bind:this={box} {onpointerdown} {onpointermove} {onpointerup} onpointercancel={onpointerup} role="textbox" tabindex="-1" aria-label={placeholder}>
  <textarea
    bind:this={tf}
    rows="1"
    {oninput}
    {onkeydown}
    {oncopy}
    oncut={oncopy}
    {onpaste}
    oncompositionstart={() => (composing = true)}
    oncompositionend={(e) => ((composing = false), oninput(e))}
    {onfocus}
    {onblur}
    autocomplete="off"
    autocapitalize="sentences"
    autocorrect="on"
    spellcheck="true"
    aria-hidden="true"
  ></textarea>
  <textarea
    bind:this={mf}
    value={SENT}
    rows="1"
    tabindex="-1"
    {oninput}
    {onkeydown}
    {oncopy}
    oncut={oncopy}
    {onpaste}
    oncompositionend={() => mf && (mf.value = lastM = SENT)}
    {onfocus}
    {onblur}
    autocomplete="off"
    autocapitalize="off"
    autocorrect="off"
    spellcheck="false"
    aria-hidden="true"
  ></textarea>
  <textarea
    bind:this={pf}
    value={SENT}
    rows="1"
    tabindex="-1"
    inputmode="none"
    {oninput}
    {onkeydown}
    {oncopy}
    oncut={oncopy}
    {onpaste}
    {onfocus}
    {onblur}
    autocomplete="off"
    autocapitalize="off"
    autocorrect="off"
    spellcheck="false"
    aria-hidden="true"
  ></textarea>
  <span class="view">{@html html}</span>
</div>
</div>

<style>
  .wrap { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
  .mbox {
    position: relative;
    flex: 1;
    min-width: 0;
    min-height: 40px;
    max-height: 160px;
    overflow-y: auto;
    box-sizing: border-box;
    padding: 9px 14px;
    border-radius: 20px;
    border: 1px solid var(--border);
    background: var(--bg-raised, var(--bg-surface));
    color: var(--text-primary);
    font-size: 16px;
    line-height: 1.5;
    overflow-wrap: anywhere;
    cursor: text;
  }
  .view { white-space: pre-wrap; }
  .mbox.focused { border-color: var(--accent-light); }
  .mbox.on { border-color: var(--accent); }
  textarea {
    position: absolute;
    resize: none;
    overflow: hidden;
    /* 2px wide, so wrapped it would break after every letter, and Home would
       go back one letter. */
    white-space: pre;
    left: 14px;
    top: 9px;
    width: 2px;
    height: 22px;
    padding: 0;
    border: 0;
    opacity: 0;
    font-size: 16px;
    background: transparent;
    color: transparent;
    caret-color: transparent;
    pointer-events: none;
  }
  .view :global(.hint) { color: var(--text-secondary); }
  .view :global(.mrun) {
    background: var(--accent-soft);
    border-radius: 6px;
    padding: 1px 3px;
    font-family: 'Times New Roman', Georgia, serif;
    font-size: 1.12em;
    /* A box of its own, so the patch covers a fraction's top and bottom
       too; inline, it only covered a line of text. It still wraps inside. */
    display: inline-block;
    max-width: 100%;
  }
  .view :global(.op) { padding: 0 0.18em; }
  .view :global(.gap) { display: inline-block; width: 0.4em; }
  .view :global(.fn) { padding-right: 0.12em; }
  .view :global(.frac) { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; margin: 0 0.1em; font-size: 0.92em; line-height: 1.15; }
  .view :global(.frac > span) { display: block; padding: 0 0.15em; }
  .view :global(.frac > .den) { border-top: 1.5px solid currentColor; }
  .view :global(sup) { font-size: 0.72em; line-height: 0; vertical-align: 0.7em; }
  .view :global(.sqrt) { display: inline-flex; align-items: stretch; }
  .view :global(.sqrt > .rad) { line-height: 1; }
  .view :global(.sqrt > .und) { border-top: 1.5px solid currentColor; padding: 0 0.1em; }
  .view :global(.ph) { display: inline-block; min-width: 0.7em; height: 1em; vertical-align: -0.1em; border: 1px dashed var(--accent-light); border-radius: 3px; }
  /* The caret takes no room, and its bar is drawn over the line. A 2px border
     with a -2px margin wasn't zero on phones that round the border down to
     whole pixels: the 15 in 9/15 was a hair too wide, and broke in two. */
  .view :global(.caret) { position: relative; display: inline-block; width: 0; height: 1.15em; vertical-align: -0.2em; visibility: hidden; }
  .view :global(.caret::before) { content: ''; position: absolute; inset: 0 auto 0 0; width: 2px; background: var(--accent); }
  .focused .view :global([data-sel]) { background: color-mix(in srgb, var(--accent) 35%, transparent); }
  .focused .view :global(.caret) { visibility: visible; animation: caret 1.06s steps(1) infinite; }
  @keyframes caret { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .focused .view :global(.caret) { animation: none; } }
</style>
