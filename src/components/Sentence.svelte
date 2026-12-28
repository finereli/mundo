<script lang="ts">
  // A sentence to tap (src/lib/sentence.ts): pick words, bracket groups of
  // words and label them, split words into parts, or mark the stressed part
  // of words already split. Only the latest reply's
  // tool is live; an older one they didn't use, or a {{show: ...}}, is drawn
  // as it is, and an answered one is `gone` (answers in lib/markdown.ts).
  import { type Group, type Shown, type Task, encodeBracket, encodeLetters, encodePick, shown, splitAt, words } from '../lib/sentence'
  import { dirOf, letters } from '../lib/hebrew'

  let { task, show, live = false, gone = false, onsend, onanswer }: { task?: Task; show?: string; live?: boolean; gone?: boolean; onsend?: (text: string) => void; onanswer?: (text: string) => void } = $props()

  const ws = $derived(task ? words(task.text) : [])

  // ---- pick
  let picked = $state(new Set<number>())
  function pick(i: number) {
    const next = new Set(picked)
    next.has(i) ? next.delete(i) : next.add(i)
    picked = next
  }

  // ---- bracket
  let groups = $state<Group[]>([])
  let start = $state<number | null>(null)
  let naming = $state<Group | null>(null) // a new group waiting for its label
  const groupAt = (i: number) => groups.find((g) => i >= g.from && i <= g.to)
  // To label words, one tap opens the labels for that word.
  const labelling = $derived(task?.tool === 'label')
  function tapBracket(i: number) {
    if (naming && !labelling) return
    const g = groupAt(i)
    if (g) {
      groups = groups.filter((x) => x !== g)
      return
    }
    if (labelling) {
      naming = { from: i, to: i, label: '' }
      return
    }
    if (start === null) {
      start = i
      return
    }
    const from = Math.min(start, i)
    const to = Math.max(start, i)
    start = null
    groups = groups.filter((x) => x.to < from || x.from > to)
    const labels = task?.labels ?? []
    if (labels.length <= 1) groups = [...groups, { from, to, label: labels[0] ?? '' }].sort((a, b) => a.from - b.from)
    else naming = { from, to, label: '' }
  }
  function label(l: string) {
    if (!naming) return
    groups = [...groups, { ...naming, label: l }].sort((a, b) => a.from - b.from)
    naming = null
  }
  // The words in order, each alone or inside its group.
  const segments = $derived.by(() => {
    const out: Array<{ group?: Group; idx: number[] }> = []
    for (let i = 0; i < ws.length; i++) {
      const g = groups.find((g) => g.from === i) ?? (naming && naming.from === i ? naming : undefined)
      if (g) {
        out.push({ group: g, idx: Array.from({ length: g.to - g.from + 1 }, (_, k) => g.from + k) })
        i = g.to
      } else out.push({ idx: [i] })
    }
    return out
  })

  // ---- split: cuts are the letter positions a word is split before. The
  // learner taps the bar between two letters. Letters do nothing, so a tap
  // that misses a bar changes nothing. With stress in its labels, a second
  // step picks the stressed part.
  const splitWords = $derived(task?.tool === 'split' ? task.text.split(/[\s,]+/).filter(Boolean) : [])
  const wizard = $derived(task?.tool === 'split' && task.labels.some((l) => /stress/i.test(l)))
  let cuts = $state<number[][]>([])
  let step = $state<'split' | 'stress'>('split')
  $effect(() => {
    if (cuts.length !== splitWords.length) cuts = splitWords.map(() => [])
  })
  function cut(w: number, at: number) {
    const c = cuts[w] ?? []
    cuts[w] = c.includes(at) ? c.filter((x) => x !== at) : [...c, at].sort((a, b) => a - b)
  }

  // ---- stress: words already split ({{stress: e|con|o|my}}), or the
  // parts from the split step. One tap marks a part.
  const stressWords = $derived(
    task?.tool === 'stress' ? task.text.split(/\s+/).filter(Boolean).map((w) => w.split('|').filter(Boolean)) : splitWords.map((w, i) => splitAt(w, cuts[i] ?? []))
  )
  let stress = $state<Record<number, number | null>>({})
  const toggleStress = (w: number, p: number) => (stress = { ...stress, [w]: stress[w] === p ? null : p })

  // ---- letters: tap letters inside the words (the root of a Hebrew word).
  const letterWords = $derived(task?.tool === 'letters' ? task.text.split(/\s+/).filter(Boolean) : [])
  let tapped = $state<Record<string, boolean>>({})
  const tapLetter = (w: number, l: number) => (tapped = { ...tapped, [`${w}:${l}`]: !tapped[`${w}:${l}`] })
  const lettersOn = (w: number) => new Set(letters(letterWords[w]).map((_, l) => l).filter((l) => tapped[`${w}:${l}`]))

  // Hebrew sentences and words run from the right, whatever language a
  // group's label is in.
  const dir = $derived(dirOf((show ?? task?.text ?? '').replace(/\]\([^)]*\)/g, ']')))

  // ---- sending
  const stressing = $derived(task?.tool === 'stress' || (wizard && step === 'stress'))
  const ready = $derived(
    task?.tool === 'bracket' || labelling ? groups.length > 0 && !naming : task?.tool === 'letters' ? Object.values(tapped).some(Boolean) : stressing ? Object.values(stress).some((p) => p != null) : true
  )
  function answer(): string {
    if (!task) return ''
    const body =
      task.tool === 'pick'
        ? encodePick(ws, picked)
        : task.tool === 'bracket' || task.tool === 'label'
          ? encodeBracket(ws, groups)
          : task.tool === 'letters'
            ? letterWords.map((w, i) => encodeLetters(w, lettersOn(i))).join(' ')
            : stressWords.map((ps, i) => ps.map((p, j) => (stress[i] === j ? `^${p}` : p)).join('|')).join(' ')
    return `{{show: ${body}}}`
  }
  const send = () => onsend?.(answer())
  // What they've tapped so far goes with a message sent from the box too: the
  // tutor asks for both at once ("Tap the adverbs, then tell me why").
  const touched = $derived(picked.size > 0 || (groups.length > 0 && !naming) || Object.values(tapped).some(Boolean) || Object.values(stress).some((p) => p != null) || cuts.some((c) => c.length))
  $effect(() => {
    onanswer?.(live && touched ? answer() : '')
    return () => onanswer?.('')
  })

  const hint = $derived(
    !task
      ? ''
      : task.tool === 'pick' || task.tool === 'letters'
        ? `Tap the ${task.labels.join(' and ') || (task.tool === 'letters' ? 'letters' : 'words')}`
        : task.tool === 'label'
          ? naming
            ? `What is ${ws[naming.from].core}?`
            : `Tap a word, then say what it is${groups.length ? ' (tap it again to undo)' : ''}`
        : task.tool === 'bracket'
          ? naming
            ? 'What is it?'
            : start !== null
              ? 'Now tap the last word of the group'
              : `Tap the first word of a group, then the last${groups.length ? ' (tap a group to undo)' : ''}`
          : stressing
            ? 'Tap the stressed syllable'
            : 'Tap between letters to split (tap again to undo)'
  )
  const shownItems = $derived(show ? shown(show) : [])
  const word = (w: { pre: string; core: string; post: string }) => `${w.pre}${w.core}${w.post}`
</script>

{#snippet readOnly(items: Shown[])}
  {#each items as it, k (k)}
    {#if it.kind === 'group'}
      <span class="group done"><span class="words">{@render readOnly(it.items)}</span>{#if it.label}<span class="label">{it.label}</span>{/if}</span>
    {:else if it.kind === 'letters'}
      <span class="w parts">{#each it.runs as r, j (j)}<span class:loud={r.on}>{r.text}</span>{/each}</span>
    {:else if it.parts}
      <span class="w parts">{it.word.pre}{#each it.parts as p, j (j)}{#if j}<span class="bar">|</span>{/if}<span class:loud={p.stress}>{p.text}</span>{/each}{it.word.post}</span>
    {:else}
      <span class="w">{it.word.pre}<span class:on={it.picked}>{it.word.core}</span>{it.word.post}</span>
    {/if}
  {/each}
{/snippet}

<div class="sentence" class:live class:gone>
  {#if show}
    <div class="line" {dir}>{@render readOnly(shownItems)}</div>
  {:else if task && !live}
    {#if task.tool === 'split' || task.tool === 'stress' || task.tool === 'letters'}
      <!-- They typed something instead: the tiles stay as they were, still. -->
      <div class="split past" {dir}>
        {#each task.text.split(task.tool === 'split' ? /[\s,]+/ : /\s+/).filter(Boolean) as w, wi (wi)}
          <span class="sw" class:tight={letters(w).length >= 10}>
            {#each task.tool !== 'stress' ? letters(w) : w.split('|').filter(Boolean) as ch, li (li)}{#if li && task.tool !== 'letters'}<span class="gap"></span>{/if}<span class="letter" class:near={task.tool === 'letters'}>{ch}</span>{/each}
          </span>
        {/each}
      </div>
    {:else}
      <div class="line" {dir}>{#each ws as w, i (i)}<span class="w">{word(w)}</span>{/each}</div>
    {/if}
  {:else if task?.tool === 'pick'}
    <p class="hint">{hint}</p>
    <div class="line" {dir}>
      {#each ws as w, i (i)}
        <span class="w">{w.pre}<button class="tap" class:on={picked.has(i)} aria-pressed={picked.has(i)} onclick={() => pick(i)}>{w.core}</button>{w.post}</span>
      {/each}
    </div>
  {:else if task?.tool === 'bracket' || task?.tool === 'label'}
    <p class="hint">{hint}</p>
    <div class="line" {dir}>
      {#each segments as s, k (k)}
        {#if s.group}
          <span class="group" class:naming={s.group === naming}>
            <span class="words">{#each s.idx as i (i)}<span class="w">{ws[i].pre}<button class="tap" onclick={() => tapBracket(i)}>{ws[i].core}</button>{ws[i].post}</span>{/each}</span>
            {#if s.group.label}<span class="label">{s.group.label}</span>{/if}
          </span>
        {:else}
          {@const i = s.idx[0]}
          <span class="w">{ws[i].pre}<button class="tap" class:start={start === i} onclick={() => tapBracket(i)}>{ws[i].core}</button>{ws[i].post}</span>
        {/if}
      {/each}
    </div>
    {#if naming}
      <div class="labels">
        {#each task.labels as l (l)}<button class="chip" onclick={() => label(l)}>{l}</button>{/each}
        <button class="chip quiet" onclick={() => (naming = null)}>Cancel</button>
      </div>
    {/if}
  {:else if task?.tool === 'letters'}
    <p class="hint">{hint}</p>
    <div class="split" {dir}>
      {#each letterWords as w, wi (wi)}
        <span class="ls">{#each letters(w) as l, li (li)}<button class="l" class:on={tapped[`${wi}:${li}`]} aria-pressed={!!tapped[`${wi}:${li}`]} onclick={() => tapLetter(wi, li)}>{l}</button>{/each}</span>
      {/each}
    </div>
  {:else if stressing}
    <p class="hint">{hint}</p>
    <div class="split" {dir}>
      {#each stressWords as ps, wi (wi)}
        <span class="syls">{#each ps as p, pi (pi)}<button class="syl" class:on={stress[wi] === pi} aria-pressed={stress[wi] === pi} onclick={() => toggleStress(wi, pi)}>{p}</button>{/each}</span>
      {/each}
    </div>
  {:else if task?.tool === 'split'}
    <p class="hint">{hint}</p>
    <div class="split" {dir}>
      {#each splitWords as w, wi (wi)}
        <span class="sw" class:tight={letters(w).length >= 10}>
          {#each letters(w) as ch, li (li)}
            {#if li}<button class="gap" class:cut={cuts[wi]?.includes(li)} aria-label="Split before {ch}" aria-pressed={cuts[wi]?.includes(li)} onclick={() => cut(wi, li)}></button>{/if}
            <span class="letter">{ch}</span>
          {/each}
        </span>
      {/each}
    </div>
  {/if}
  {#if task && live}
    <div class="send-row">
      {#if wizard && step === 'stress'}<button class="back" onclick={() => ((step = 'split'), (stress = {}))}>Back</button>{/if}
      {#if wizard && step === 'split'}
        <button class="send" onclick={() => (step = 'stress')}>Next</button>
      {:else}
        <button class="send" disabled={!ready} onclick={send}>Send</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .sentence { display: flex; flex-direction: column; margin: 0.2em 0 0.7em; }
  .sentence:last-child { margin-bottom: 0; }
  .sentence.live { padding: 10px 12px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-surface); }
  .hint { margin: 0 0 8px; font-size: 0.8rem; color: var(--text-secondary); }
  /* Words sit on one baseline, in a labelled box or out of one. */
  .line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 4px; font-size: 1.05rem; line-height: 1.5; }
  .w { white-space: nowrap; }
  .w.parts { margin-inline-end: 8px; }
  .tap { padding: 2px 5px; border: 1px solid transparent; border-radius: 6px; background: var(--bg-hover); color: var(--text-primary); font: inherit; cursor: pointer; }
  .tap.on { background: var(--accent); color: var(--bg-surface); }
  .w > .on:not(.tap) { background: var(--accent); color: var(--bg-surface); border-radius: 5px; padding: 0 4px; }
  .tap.start { border-color: var(--accent); }
  .group { display: inline-flex; flex-direction: column; align-items: center; padding: 2px 4px 1px; border: 1.5px solid var(--accent); border-radius: 8px; }
  .group .words { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px; }
  .group.naming { border-style: dashed; }
  .label { font-size: 0.72rem; color: var(--accent-text); line-height: 1.3; }
  .labels { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
  .chip { padding: 5px 12px; border: 1px solid var(--accent); border-radius: 999px; background: none; color: var(--accent-text); font: inherit; font-size: 0.9rem; cursor: pointer; }
  .chip.quiet { border-color: var(--border); color: var(--text-secondary); }
  /* Each word is a tile of its own: the gaps between letters are as wide
     as a space, so without one a row of words read as a single word. */
  .split { display: flex; flex-wrap: wrap; gap: 10px; }
  .sw { display: inline-flex; align-items: stretch; padding: 0 10px; border-radius: 10px; background: var(--bg-hover); }
  .letter { padding: 8px 0; color: var(--text-primary); font-size: 1.35rem; font-family: ui-monospace, Menlo, Consolas, monospace; user-select: none; }
  .letter.near { padding-inline: 4px; }
  .gap { width: 20px; min-height: 44px; padding: 0; border: none; background: none; cursor: pointer; position: relative; }
  .gap::after { content: ''; position: absolute; left: 9px; top: 25%; bottom: 25%; width: 2px; border-radius: 1px; background: color-mix(in srgb, var(--text-secondary) 40%, transparent); }
  .gap.cut::after { width: 3px; left: 8px; top: 4px; bottom: 4px; background: var(--accent); }
  /* A long word stays on one phone-width line. */
  .past { opacity: 0.6; }
  .past .gap { cursor: default; }
  .tight .letter { font-size: 1.1rem; }
  .tight .gap { width: 13px; }
  .tight .gap::after { left: 6px; }
  .tight .gap.cut::after { left: 5px; }
  .loud { color: var(--accent-text); font-weight: 700; }
  /* Letters to tap: close enough to read as a word, wide enough for a thumb. */
  .ls { display: inline-flex; gap: 2px; max-width: 100%; box-sizing: border-box; padding: 0 4px; border-radius: 10px; background: var(--bg-hover); }
  /* A long word narrows its letters to stay on one line. */
  .l { flex: 0 1 auto; width: 34px; min-width: 18px; min-height: 48px; padding: 4px 0; border-radius: 8px; color: var(--text-primary); font: inherit; font-size: 1.6rem; line-height: 1.5; text-align: center; cursor: pointer; }
  .l.on { background: var(--accent); color: var(--bg-surface); }
  .syls { display: inline-flex; gap: 6px; }
  .syl { min-height: 44px; padding: 8px 12px; border: 1px solid var(--border); border-radius: 9px; background: var(--bg-hover); color: var(--text-primary); font: inherit; font-size: 1.15rem; font-family: ui-monospace, Menlo, Consolas, monospace; cursor: pointer; }
  .syl.on { background: var(--accent); border-color: var(--accent); color: var(--bg-surface); }
  .back { margin-inline-end: auto; padding: 6px 4px; border: none; background: none; color: var(--text-secondary); font: inherit; font-size: 0.9rem; cursor: pointer; }
  .bar { margin: 0 2px; color: var(--accent-text); }
  .send-row { display: flex; justify-content: flex-end; margin-top: 10px; }
  .send { padding: 6px 16px; border: none; border-radius: 999px; background: var(--accent); color: var(--bg-surface); font: inherit; font-size: 0.9rem; font-weight: 500; cursor: pointer; }
  .send:disabled { opacity: 0.4; cursor: default; }
</style>
