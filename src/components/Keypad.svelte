<script lang="ts">
  // The keys for math on a phone, in the place of its keyboard, which puts
  // letters, digits and symbols on three different screens. ∑ opens it, and
  // what they press goes into the same box (MathBox.pressKey). The digits
  // have 1 2 3 on top, as on a phone and in the drill, and ⌫ and ↵ are in the
  // bottom right corner, where the phone's keyboard has them. On its side a phone has little height, so the same keys go in
  // three rows. The letters are the ones in the lesson (lib/letters.ts),
  // and abc goes back to words and the phone's keyboard, as ∑ does. Another
  // letter is typed there, and ∑ takes it into the formula. ↵ is there since
  // people work a problem out one line under another. A power that isn't a
  // square is a long press on the square, since most powers are squares. The
  // space is for 1 1/3 and for getting out of a fraction (MathDoc.space).
  import { keyboard } from '../lib/keyboard.svelte'
  let { letters, onkey }: { letters: string[]; onkey: (key: string) => void } = $props()

  const flat = $derived(keyboard.width > keyboard.full)
  // As tall as their keyboard, within what the keys and the chat need.
  const between = (least: number, h: number, most: number) => Math.max(least, Math.min(h, most))
  const height = $derived(flat ? between(126, keyboard.full * 0.42, 180) : between(232, keyboard.tall || 268, Math.min(340, keyboard.full * 0.47)))

  type Key = { key: string; label: string; name: string; at: string; kind?: 'num' | 'var' | 'word'; held?: string }
  const k = (at: string, key: string, name = key, label = key, kind?: Key['kind']): Key => ({ key, label, name, at, kind })
  const keys = $derived([
    k('fr', 'frac', 'Fraction', 'a/b'),
    { ...k('sq', 'square', 'Squared, or hold for any power', '2'), held: 'power' },
    k('rt', 'sqrt', 'Square root', '√'),
    k('lt', '<', 'Less than'),
    k('gt', '>', 'Greater than'),
    k('de', 'back', 'Delete', '⌫'),
    ...letters.map((c, i) => k(`v${i}`, `letter ${c}`, c, c, 'var')),
    k('op', '(', 'Open bracket'),
    k('cl', ')', 'Close bracket'),
    k('sp', 'space', 'Space'),
    k('en', 'enter', 'New line'),
    { ...k('do', '.', 'Decimal point, or hold for a comma'), held: ',' },
    ...[...'0123456789'].map((c) => k(`n${c}`, c, c, c, 'num')),
    k('di', '÷', 'Divided by'),
    k('ti', '*', 'Times', '×'),
    k('mi', '-', 'Minus', '−'),
    k('pl', '+', 'Plus'),
    k('eq', '=', 'Equals'),
    k('ab', 'abc', 'Back to words', 'abc', 'word'),
  ])

  // A key works as the finger lands, like the phone's own. abc waits for the
  // finger to lift, since a phone opens its keyboard only for a whole tap.
  // Holding ⌫ goes on deleting. A key that does something else when it's held
  // waits for the finger too, to know which of the two they want.
  let hold: ReturnType<typeof setTimeout> | undefined
  // The key under the finger. Not :active, which stayed on one key after
  // others were pressed.
  let lit = $state('')
  let waiting = '' // a key with a long press, while the finger is on it
  function release() {
    clearTimeout(hold)
    lit = waiting = ''
  }
  function up() {
    const key = waiting
    release()
    if (key) onkey(key)
  }
  function again() {
    onkey('back')
    hold = setTimeout(again, 70)
  }
  function down(e: PointerEvent, key: string, held?: string) {
    e.preventDefault() // the box keeps the focus
    up() // a fast second finger lands before the first one lifts
    lit = key
    if (key === 'abc') return
    if (held) {
      waiting = key
      hold = setTimeout(() => (release(), onkey(held)), 400)
      return
    }
    onkey(key)
    if (key === 'back') hold = setTimeout(again, 450)
  }
  const click = (e: MouseEvent, key: string) => (key === 'abc' || e.detail === 0) && onkey(key)
  $effect(() => release)
</script>

<svelte:document onpointerup={up} onpointercancel={release} />

<div class="pad" class:flat role="toolbar" tabindex="-1" aria-label="Math keypad" style:height="calc({height}px + var(--safe-bottom))" onpointerdown={(e) => e.preventDefault()} oncontextmenu={(e) => e.preventDefault()}>
  {#each keys as { key, label, name, at, kind, held } (at)}
    <button type="button" class={kind} class:lit={lit === key} style:grid-area={at} aria-label={name} onpointerdown={(e) => down(e, key, held)} onclick={(e) => click(e, key)}>
      {#if key === 'square'}<span class="base"></span><sup>{label}</sup>{:else if key === 'space'}<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11v4h16v-4" /></svg>{:else if key === 'enter'}<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6v7H4m5-5-5 5 5 5" /></svg>{:else}{label}{/if}
      {#if held}<span class="more"></span>{/if}
    </button>
  {/each}
</div>

<style>
  .pad {
    flex: none;
    display: grid;
    gap: 5px;
    width: 100%;
    max-width: 720px;
    margin: 0 auto;
    padding: 4px 6px calc(6px + var(--safe-bottom));
    background: var(--bg-surface);
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    touch-action: manipulation;
    grid-template: repeat(5, minmax(0, 1fr)) / repeat(6, minmax(0, 1fr));
    grid-template-areas:
      'fr sq rt lt gt ti'
      'v0 op n1 n2 n3 mi'
      'v1 cl n4 n5 n6 pl'
      'v2 di n7 n8 n9 de'
      'ab sp do n0 eq en';
  }
  .flat {
    grid-template: repeat(3, minmax(0, 1fr)) / repeat(10, minmax(0, 1fr));
    grid-template-areas:
      'fr sq v0 op n1 n2 n3 ti lt gt'
      'rt di v1 cl n4 n5 n6 mi pl de'
      'ab sp v2 do n7 n8 n9 n0 eq en';
  }
  button {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 9px;
    background: var(--bg-hover);
    color: var(--text-primary);
    font: 22px/1 'Times New Roman', Georgia, serif;
  }
  .num { background: var(--bg-raised); border: 1px solid var(--border); font: 500 21px/1 var(--font-body); }
  .var { font-style: italic; font-size: 23px; color: var(--accent-text); }
  .word { font: 15px/1 var(--font-body); color: var(--text-secondary); }
  button.lit { background: var(--accent-soft); }
  .base { width: 13px; height: 13px; border: 1.5px dashed currentColor; border-radius: 3px; opacity: 0.7; }
  /* There's more when you hold it. */
  .more { position: absolute; right: 6px; bottom: 6px; width: 4px; height: 4px; border-radius: 50%; background: currentColor; opacity: 0.6; }
  sup { font-size: 14px; line-height: 1; margin: -12px 0 0 2px; }
</style>
