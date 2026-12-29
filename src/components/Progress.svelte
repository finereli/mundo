<script lang="ts">
  // How far they've got in the open course: a circle for every concept, by stage,
  // and in Math the times table. It comes from the tutor's record
  // (worker/record.ts, stages) and the drills (worker/facts.ts, table).
  import { tutor } from '../lib/tutor.svelte'
  import Measure from './Measure.svelte'
  import Popup from './Popup.svelte'

  $effect(() => {
    const code = tutor.course?.code
    if (code) tutor.loadProgress(code)
  })

  const stages = $derived(tutor.progress?.stages ?? [])
  const used = (ideas: Array<{ days: number }>) => ideas.filter((i) => i.days).length
  const all = $derived(stages.flatMap((s) => s.ideas))
  // How much of the circles is filled in: a full one is one, a half one a half.
  // Rounded down, so 100% is only when they're all full.
  const percent = $derived(all.length ? Math.floor((all.reduce((n, i) => n + Math.min(i.days, 2) / 2, 0) / all.length) * 100) : 0)
  // The ones they still got right a month after the first time.
  const kept = $derived(all.filter((i) => i.kept).length)
  const keptPercent = $derived(all.length ? Math.floor((kept / all.length) * 100) : 0)
  let asking = $state(false)
  let open = $state<string | null>(null)
  const often = (days: number) => (days > 1 ? `${days} days` : days ? '1 day' : '')

  const N = 20
  const rows = Array.from({ length: N - 1 }, (_, i) => i + 2)
  const table = $derived(tutor.progress?.table ?? null)
  const products = $derived(new Map((table ?? []).map((p) => [`${p.a}x${p.b}`, p])))
  const at = (a: number, b: number) => products.get(`${Math.min(a, b)}x${Math.max(a, b)}`)
  const HOW = { quick: 'Quick', steady: 'Steady', slow: 'Worked out', missed: 'Missed last time' }
  let picked = $state<[number, number] | null>(null)
  const about = $derived.by(() => {
    if (!picked) return 'Tap a square to see how it went.'
    const [a, b] = picked
    const p = at(a, b)
    return `${a} × ${b}: ${p ? HOW[p.how].toLowerCase() + (p.seconds !== null ? `, ${p.seconds.toFixed(1)} seconds` : '') : 'not tried yet'}`
  })
</script>

<div class="progress">
  {#if !tutor.progress}
    <p class="hint">…</p>
  {:else}
    <h2>{tutor.course?.name}</h2>
    <div class="numbers">
      <div>
        <p class="percent"><strong>{percent}%</strong> <span>{used(all)} of {all.length} concepts so far</span></p>
        <p class="long"><strong>{keptPercent}%</strong> <span>remembered after a month</span></p>
      </div>
      <button class="help" onclick={() => (asking = true)} aria-label="What the numbers mean">?</button>
    </div>
    <div class="bar" aria-hidden="true"><div style:width="{percent}%"></div></div>
    <ul class="stages">
      {#each stages as s (s.name)}
        {@const isOpen = open === s.name}
        <li>
          <button class="stage" aria-expanded={isOpen} onclick={() => (open = isOpen ? null : s.name)}>
            <span class="top"><span class="name">{s.name}</span><span class="count">{used(s.ideas)} of {s.ideas.length}</span></span>
            <span class="dots" aria-hidden="true">{#each s.ideas as i, k (k)}<i class="dot" class:some={i.days === 1} class:full={i.days > 1} class:kept={i.kept}></i>{/each}</span>
          </button>
          {#if isOpen}
            <ul class="ideas">
              {#each s.ideas as i, k (k)}
                <li><i class="dot" class:some={i.days === 1} class:full={i.days > 1} class:kept={i.kept}></i><span class="idea" class:not={!i.days}>{i.name}</span><span class="count">{often(i.days)}</span></li>
              {/each}
            </ul>
          {/if}
        </li>
      {/each}
    </ul>
    <p class="key"><span><i class="dot kept full"></i> remembered after a month</span><span><i class="dot full"></i> used on two days or more</span><span><i class="dot some"></i> used on one day</span><span><i class="dot"></i> not yet</span></p>

    {#if table}
      <h2 class="next">Times tables</h2>
      <p class="sum">{table.length ? about : 'Your squares fill in as you do drills and multiply in lessons.'}</p>
      <div class="grid" style:--n={N} role="group" aria-label="Times tables up to {N}">
        <span class="head">×</span>
        {#each rows as b (b)}<span class="head" class:on={picked?.[1] === b}>{b}</span>{/each}
        {#each rows as a (a)}
          <span class="head" class:on={picked?.[0] === a}>{a}</span>
          {#each rows as b (b)}
            {@const p = at(a, b)}
            <button class="cell {p?.how ?? ''}" class:picked={picked?.[0] === a && picked?.[1] === b} tabindex={p ? 0 : -1} aria-label="{a} × {b}: {p ? HOW[p.how].toLowerCase() : 'not tried yet'}" onclick={() => (picked = [a, b])}></button>
          {/each}
        {/each}
      </div>
      <p class="key"><span><i class="sq quick"></i> under 4 seconds</span><span><i class="sq steady"></i> 4 to 8</span><span><i class="sq slow"></i> slower, or worked out</span><span><i class="sq missed"></i> missed last time</span></p>
    {/if}
  {/if}
</div>

{#if asking && tutor.progress}
  <Popup tall label="What the numbers mean" status="What the numbers mean" onclose={() => (asking = false)}>
    <Measure sounds={tutor.progress.sounds} pair={tutor.progress.pair} />
  </Popup>
{/if}

<style>
  .progress { max-width: 720px; margin: 0 auto; padding: 14px 16px 48px; }
  .hint { color: var(--text-secondary); text-align: center; padding: 30px 10px; }
  h2 { margin: 0; font-size: 1.1rem; font-weight: 600; }
  .next { margin-top: 32px; }
  .numbers { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin: 6px 0 10px; }
  .percent, .long { margin: 0; font-size: 0.92rem; color: var(--text-secondary); }
  .percent strong { margin-inline-end: 6px; font-size: 1.7rem; font-weight: 600; color: var(--accent-text); font-variant-numeric: tabular-nums; }
  .long strong { margin-inline-end: 4px; font-size: 1.05rem; font-weight: 600; color: var(--ok, #16a34a); font-variant-numeric: tabular-nums; }
  .help { flex: none; width: 32px; height: 32px; margin-top: 6px; border-radius: 50%; border: 1px solid var(--border); color: var(--text-secondary); font-size: 0.95rem; }
  .bar { height: 8px; margin-bottom: 14px; border-radius: 4px; background: var(--bg-hover); overflow: hidden; }
  .bar div { height: 100%; border-radius: 4px; background: var(--accent); }
  .sum { margin: 4px 0 12px; font-size: 0.92rem; color: var(--text-secondary); }
  ul { list-style: none; margin: 0; padding: 0; }
  .stages > li { border-bottom: 1px solid var(--border); }
  .stage { display: block; width: 100%; padding: 12px 0; text-align: start; }
  .top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
  .name { font-weight: 500; }
  .count { flex: none; font-size: 0.8rem; color: var(--text-secondary); font-variant-numeric: tabular-nums; }
  .dots { display: flex; flex-wrap: wrap; gap: 6px; }
  /* Global for the explanation behind the ? (Measure.svelte), which draws them too. */
  :global(i.dot) { flex: none; display: inline-block; box-sizing: border-box; width: 13px; height: 13px; border-radius: 50%; border: 1.5px solid color-mix(in srgb, var(--text-secondary) 55%, transparent); }
  :global(i.dot.some) { border-color: var(--accent); background: linear-gradient(90deg, var(--accent) 50%, transparent 50%); }
  :global(i.dot.full) { border-color: var(--accent); background: var(--accent); }
  :global(i.dot.kept) { border-color: var(--ok, #16a34a); background: var(--ok, #16a34a); }
  .ideas { padding: 0 0 12px; }
  .ideas li { display: flex; align-items: baseline; gap: 10px; padding: 5px 0; font-size: 0.92rem; line-height: 1.4; }
  .ideas i { position: relative; top: 1px; }
  .idea { flex: 1; min-width: 0; }
  .not { color: var(--text-secondary); }
  .key { display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 14px 0 0; font-size: 0.8rem; color: var(--text-secondary); }
  .key span { display: inline-flex; align-items: center; gap: 6px; }
  .grid { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 2px; max-width: 480px; touch-action: manipulation; }
  .head { display: grid; place-items: center; font-size: clamp(0.55rem, 2.4vw, 0.72rem); color: var(--text-secondary); font-variant-numeric: tabular-nums; }
  .head.on { color: var(--accent-text); font-weight: 700; }
  .cell { aspect-ratio: 1; border-radius: 3px; background: var(--bg-hover); }
  .cell.picked { outline: 2px solid var(--text-primary); outline-offset: 0; z-index: 1; }
  .sq { flex: none; width: 13px; height: 13px; border: none; border-radius: 3px; }
  .quick { background: var(--accent); }
  .steady { background: color-mix(in srgb, var(--accent) 62%, var(--bg-surface)); }
  .slow { background: color-mix(in srgb, var(--accent) 32%, var(--bg-surface)); }
  .missed { background: #d9822b; }
</style>
