<script lang="ts">
  // {{move: Turn it into a question | the old dog is barking?}}: they tap a
  // word, then the place it goes. They can keep a version and try another, and
  // Send posts each as a {{show: ...}} line. In December 2026 the grammar tutor
  // had them type whole sentences again just to move a word.
  import type { Task } from '../lib/sentence'
  import { capital, moving, put, sentenceOf } from '../lib/move'

  let { task, live = false, gone = false, onsend, onanswer }: { task: Task; live?: boolean; gone?: boolean; onsend?: (text: string) => void; onanswer?: (text: string) => void } = $props()

  const start = $derived(moving(task.text))
  let moved = $state<string[] | null>(null)
  const pieces = $derived(moved ?? start.pieces)
  let held = $state<number | 'comma' | null>(null) // the word they tapped, or a new comma
  let kept = $state<string[]>([])

  const now = $derived(sentenceOf(pieces, start.end))
  const first = $derived(sentenceOf(start.pieces, start.end))
  const fresh = $derived(now !== first && !kept.includes(now))
  const all = $derived(fresh ? [...kept, now] : kept)
  const answer = $derived(all.map((s) => `{{show: ${s}}}`).join('\n'))
  $effect(() => {
    onanswer?.(live ? answer : '')
    return () => onanswer?.('')
  })

  function tap(i: number) {
    if (pieces[i] === ',') {
      moved = pieces.filter((_, k) => k !== i)
      held = null
    } else held = held === i ? null : i
  }
  function drop(gap: number) {
    if (held === null) return
    moved = held === 'comma' ? [...pieces.slice(0, gap), ',', ...pieces.slice(gap)] : put(pieces, held, gap)
    held = null
  }
  function keep() {
    kept = [...kept, now]
    held = null
  }
  // The two gaps beside the word they're holding would leave it where it is, and
  // a comma goes after a word, never first or next to another.
  const open = (gap: number) =>
    held === 'comma' ? gap > 0 && gap < pieces.length && pieces[gap] !== ',' && pieces[gap - 1] !== ',' : held !== null && gap !== held && gap !== held + 1
</script>

{#snippet gap(i: number)}
  <button class="gap" class:open={open(i)} disabled={!open(i)} aria-label={i < pieces.length ? `Put it before ${pieces[i]}` : 'Put it at the end'} onclick={() => drop(i)}></button>
{/snippet}

<div class="move" class:live class:gone>
  {#if !live}
    <p class="still">{first}</p>
  {:else}
    {#if task.labels[0]}<p class="task">{task.labels[0]}</p>{/if}
    <p class="hint">{held === 'comma' ? 'Now tap where the comma goes' : held !== null ? 'Now tap where it goes' : fresh ? 'Send it, or keep it and try another' : 'Tap a word to move it'}</p>
    <div class="line">
      {#each pieces as p, i (i)}
        <span class="unit">{@render gap(i)}<button class="tile" class:comma={p === ','} class:held={held === i} aria-pressed={held === i} aria-label={p === ',' ? 'Take the comma out' : undefined} onclick={() => tap(i)}>{i ? p : capital(p)}</button></span>
      {/each}
      <span class="unit">{@render gap(pieces.length)}<span class="end">{start.end}</span></span>
    </div>
    {#if kept.length}
      <div class="kept">
        {#each kept as k (k)}<div class="one"><span>{k}</span><button aria-label="Take out: {k}" onclick={() => (kept = kept.filter((x) => x !== k))}>✕</button></div>{/each}
      </div>
    {/if}
    <div class="row">
      <button class="chip" class:held={held === 'comma'} aria-pressed={held === 'comma'} aria-label="Add a comma" onclick={() => (held = held === 'comma' ? null : 'comma')}>+ ,</button>
      {#if moved && now !== first}<button class="quiet" onclick={() => ((moved = null), (held = null))}>Start over</button>{/if}
      <span class="space"></span>
      {#if fresh}<button class="quiet" onclick={keep}>Keep</button>{/if}
      <button class="send" disabled={!answer} onclick={() => onsend?.(answer)}>Send</button>
    </div>
  {/if}
</div>

<style>
  .move { margin: 0.2em 0 0.7em; }
  .move:last-child { margin-bottom: 0; }
  .move.live { padding: 10px 12px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-surface); }
  .still { margin: 0; font-size: 1.05rem; line-height: 1.5; }
  .task { margin: 0 0 2px; font-size: 0.95rem; font-weight: 500; }
  .hint { margin: 0 0 8px; font-size: 0.8rem; color: var(--text-secondary); }
  .line { display: flex; flex-wrap: wrap; row-gap: 8px; margin-inline-start: -6px; font-size: 1.05rem; line-height: 1.5; }
  .unit { display: inline-flex; align-items: center; max-width: 100%; }
  .tile { min-height: 36px; padding: 4px 7px; border: 1px solid transparent; border-radius: 7px; background: var(--bg-hover); color: var(--text-primary); font: inherit; text-align: start; cursor: pointer; }
  .tile.held { background: var(--accent); color: var(--bg-surface); }
  .tile.comma { min-width: 22px; padding-inline: 4px; text-align: center; font-weight: 700; }
  /* Always as wide, so nothing shifts when a word is picked up. The part that
     takes a tap reaches over the edges of the words beside it. */
  .gap { position: relative; flex: none; width: 10px; height: 36px; padding: 0; border: none; background: none; }
  .gap.open { cursor: pointer; z-index: 1; }
  .gap.open::before { content: ''; position: absolute; inset: -4px -8px; }
  .gap.open::after { content: ''; position: absolute; left: 3px; top: 3px; bottom: 3px; width: 4px; border-radius: 2px; background: var(--accent); }
  .end { margin-inline-start: -4px; font-size: 1.15rem; }
  .kept { margin-top: 12px; }
  .one { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 4px 0; border-top: 1px solid var(--border); font-size: 0.98rem; }
  .kept button { flex: none; padding: 4px 8px; border: none; background: none; color: var(--text-secondary); font: inherit; font-size: 0.85rem; cursor: pointer; }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 10px; }
  .space { flex: 1; }
  .chip { min-width: 44px; padding: 5px 12px; border: 1px solid var(--border); border-radius: 999px; background: none; color: var(--text-primary); font: inherit; font-size: 0.9rem; cursor: pointer; }
  .chip.held { border-color: var(--accent); background: var(--accent); color: var(--bg-surface); }
  .quiet { padding: 6px; border: none; background: none; color: var(--accent-text); font: inherit; font-size: 0.88rem; cursor: pointer; }
  .send { padding: 6px 16px; border: none; border-radius: 999px; background: var(--accent); color: var(--bg-surface); font: inherit; font-size: 0.9rem; font-weight: 500; cursor: pointer; }
  .send:disabled { opacity: 0.4; cursor: default; }
</style>
