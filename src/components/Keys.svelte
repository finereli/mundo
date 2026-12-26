<script lang="ts">
  // Which Latin letters make which: every letter with its keys, then the
  // rules. Behind the ? next to the button that switches them, and in
  // Settings, under the course.
  import { type Translit, chart } from '../lib/translit'
  let { translit, rtl = false }: { translit: Translit; rtl?: boolean } = $props()
  const letters = $derived(chart(translit))
</script>

<div class="keys">
  <div class="grid" dir={rtl ? 'rtl' : undefined}>
    {#each letters as [letter, keys] (letter)}
      <div class="cell" dir="ltr"><span class="letter">{letter}</span><span class="with">{#each keys as k, i (k)}{#if i}<i>or</i>{/if}<kbd>{k}</kbd>{/each}</span></div>
    {/each}
  </div>
  <ul>
    {#each translit.notes as n (n)}<li>{n}</li>{/each}
    <li>The button under the box switches between {translit.button} and abc, for writing English. On a computer, / at the start of a word does the same.</li>
  </ul>
</div>

<style>
  .keys { min-height: 0; overflow-y: auto; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(54px, 1fr)); gap: 6px; }
  .cell { display: flex; flex-direction: column; align-items: center; padding: 3px 2px 4px; border-radius: 8px; background: var(--bg-hover); }
  .letter { font-size: 1.2rem; line-height: 1.35; color: var(--text-primary); }
  .with { font-size: 0.82rem; line-height: 1.3; white-space: nowrap; }
  kbd { font: inherit; font-weight: 600; color: var(--accent-text); }
  i { margin: 0 3px; font-style: normal; font-size: 0.72rem; color: var(--text-secondary); }
  ul { margin: 12px 0 0; padding-inline-start: 1.1em; font-size: 0.86rem; line-height: 1.4; color: var(--text-secondary); }
  li + li { margin-top: 4px; }
</style>
