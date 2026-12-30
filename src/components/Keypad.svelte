<script lang="ts">
  // The keys for math on a phone, in the place of its keyboard, which puts
  // letters, digits and symbols on three different screens. ∑ opens it, and
  // what they press goes into the same box (MathBox.pressKey). It's laid out
  // like the Desmos keypad, but with 1 2 3 on top, as on a phone and in the
  // drill. On its side a phone has little height, so the same keys go in
  // three rows. The letters are the ones in the lesson (lib/letters.ts),
  // and abc brings back the phone's keyboard for any other. The top row has
  // seven keys and the others six, since a new line was missing: people work
  // a problem out one line under another.
  import { keyboard } from '../lib/keyboard.svelte'
  let { letters, onkey }: { letters: string[]; onkey: (key: string) => void } = $props()

  const flat = $derived(keyboard.width > keyboard.full)
  // As tall as their keyboard, within what the keys and the chat need.
  const between = (least: number, h: number, most: number) => Math.max(least, Math.min(h, most))
  const height = $derived(flat ? between(126, keyboard.full * 0.42, 180) : between(232, keyboard.tall || 268, Math.min(340, keyboard.full * 0.47)))

  type Key = { key: string; label: string; name: string; at: string; kind?: 'num' | 'var' | 'word' }
  const k = (at: string, key: string, name = key, label = key, kind?: Key['kind']): Key => ({ key, label, name, at, kind })
  const top = [
    k('fr', 'frac', 'Fraction', 'a/b'),
    k('sq', 'square', 'Squared', '2'),
    k('pw', 'power', 'Power', 'n'),
    k('rt', 'sqrt', 'Square root', '√'),
    k('pi', 'pi', 'Pi', 'π'),
    k('en', 'enter', 'New line', '↵'),
    k('de', 'back', 'Delete', '⌫'),
  ]
  const rest = $derived([
    ...letters.map((c, i) => k(`v${i}`, `letter ${c}`, c, c, 'var')),
    k('op', '(', 'Open bracket'),
    k('cl', ')', 'Close bracket'),
    k('co', ',', 'Comma'),
    k('ne', 'next', 'Move on', '→'),
    k('do', '.', 'Decimal point'),
    ...[...'0123456789'].map((c) => k(`n${c}`, c, c, c, 'num')),
    k('di', '÷', 'Divided by'),
    k('ti', '*', 'Times', '×'),
    k('mi', '-', 'Minus', '−'),
    k('pl', '+', 'Plus'),
    k('eq', '=', 'Equals'),
    k('ab', 'abc', "The phone's keyboard", 'abc', 'word'),
  ])

  // A key works as the finger lands, like the phone's own. abc waits for the
  // finger to lift, since a phone opens its keyboard only for a whole tap.
  // Holding ⌫ goes on deleting.
  let hold: ReturnType<typeof setTimeout> | undefined
  // The key under the finger. Not :active, which stayed on one key after
  // others were pressed.
  let lit = $state('')
  function release() {
    clearTimeout(hold)
    lit = ''
  }
  function again() {
    onkey('back')
    hold = setTimeout(again, 70)
  }
  function down(e: PointerEvent, key: string) {
    e.preventDefault() // the box keeps the focus
    release()
    lit = key
    if (key === 'abc') return
    onkey(key)
    if (key === 'back') hold = setTimeout(again, 450)
  }
  const click = (e: MouseEvent, key: string) => (key === 'abc' || e.detail === 0) && onkey(key)
  $effect(() => release)
</script>

<svelte:document onpointerup={release} onpointercancel={release} />

<div class="pad" class:flat role="toolbar" tabindex="-1" aria-label="Math keypad" style:height="calc({height}px + var(--safe-bottom))" onpointerdown={(e) => e.preventDefault()} oncontextmenu={(e) => e.preventDefault()}>
  <div class="top">{#each top as t (t.at)}{@render button(t)}{/each}</div>
  {#each rest as r (r.at)}{@render button(r)}{/each}
</div>

{#snippet button({ key, label, name, at, kind }: Key)}
    <button type="button" class={kind} class:lit={lit === key} style:grid-area={at} aria-label={name} onpointerdown={(e) => down(e, key)} onclick={(e) => click(e, key)}>
      {#if key === 'square' || key === 'power'}<span class="base"></span><sup>{label}</sup>{:else}{label}{/if}
    </button>
{/snippet}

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
      'top top top top top top'
      'v0 op n1 n2 n3 di'
      'v1 cl n4 n5 n6 ti'
      'v2 co n7 n8 n9 mi'
      'ab ne do n0 eq pl';
  }
  .top { grid-area: top; display: flex; gap: 5px; }
  .top > button { flex: 1; min-width: 0; }
  .flat .top { display: contents; }
  .flat {
    grid-template: repeat(3, minmax(0, 1fr)) / repeat(11, minmax(0, 1fr));
    grid-template-areas:
      'fr sq v0 op n1 n2 n3 di rt en de'
      'pw pi v1 cl n4 n5 n6 ti mi pl pl'
      'ab ne v2 co n7 n8 n9 n0 do eq eq';
  }
  button {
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
  sup { font-size: 14px; line-height: 1; margin: -12px 0 0 2px; }
</style>
