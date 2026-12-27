<script lang="ts">
  // {{drill: 17 × 14 | 13 × 18}} or {{drill: ___ café? = queres / quero | ...}}: a button in the tutor's message that opens
  // a minute of quick questions, one at a time. When it ends, what they
  // answered and how long each took goes to the tutor as their message, and
  // their bubble shows it (`answer`). lib/drill.ts reads and writes both.
  // The questions come in a new order each time. One they miss shows its
  // answer and comes back once at the end. There's no clock on the screen:
  // we time them, and don't hurry them. They type the answer to a sum; for
  // anything else they tap it among the choices.
  import Popup from './Popup.svelte'
  import { type Question, type Try, inGap, lines, questions, results, sentence, spoken } from '../lib/drill'
  import { tutor } from '../lib/tutor.svelte'

  let { body, live = false, gone = false, answer = false, onsend }: { body: string; live?: boolean; gone?: boolean; answer?: boolean; onsend?: (text: string) => void } = $props()

  const asked = $derived(answer ? [] : questions(body))
  const done = $derived(answer ? lines(body) : [])

  let open = $state(false)
  let order: Question[] = []
  let queue = $state<Question[]>([])
  let at = $state(0)
  let said = $state('')
  // ready: a moment to look up before the first; ask: the clock is running;
  // right: the answer stays for a moment; missed: we show the answer.
  let phase = $state<'ready' | 'ask' | 'right' | 'missed'>('ready')
  let tries = new Map<string, Try[]>()
  let began = 0
  let away = false // they left the app during this question
  let timer: ReturnType<typeof setTimeout> | undefined
  const now = $derived(queue[at])
  const parts = $derived(now?.choices ? sentence(now.ask) : null)
  // Long choices need the width.
  const columns = $derived.by(() => {
    const c = now?.choices ?? []
    const longest = Math.max(0, ...c.map((x) => x.length))
    if (longest > 18) return 1
    return longest > 9 || c.length === 2 || c.length === 4 ? 2 : 3
  })

  function start() {
    order = [...asked]
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    queue = [...order]
    at = 0
    said = ''
    tries = new Map()
    phase = 'ready'
    open = true
    timer = setTimeout(ask, 900)
  }

  function ask() {
    said = ''
    phase = 'ask'
    away = document.hidden
    began = performance.now()
  }

  function settle(s: string | null) {
    const right = s === now.answer
    const before = tries.get(now.ask) ?? []
    tries.set(now.ask, [...before, { said: s, right, seconds: away ? null : (performance.now() - began) / 1000 }])
    if (!right && !before.length) queue.push(now)
    phase = right ? 'right' : 'missed'
    if (right) timer = setTimeout(next, now.choices ? 600 : 350) // a sentence takes longer to see whole
  }

  function next() {
    tutor.hush()
    if (at + 1 >= queue.length) return finish()
    at++
    ask()
  }

  // The last digit answers it: a Send for each would add to the time.
  function digit(d: string) {
    if (phase !== 'ask' || now.choices) return
    said += d
    if (said.length >= now.answer.length) settle(said)
  }
  const back = () => phase === 'ask' && !now.choices && (said = said.slice(0, -1))
  function pick(c: string) {
    if (phase !== 'ask') return
    said = c
    settle(c)
  }

  function shut() {
    clearTimeout(timer)
    tutor.hush()
    open = false
  }
  // Stopping early sends what there is; with nothing answered, the button
  // is still there to start again.
  function finish() {
    if (!open) return
    shut()
    if (tries.size) onsend?.(results(order, tries))
  }

  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    // On a computer, 1 to 9 pick a choice.
    if (now?.choices && /^[1-9]$/.test(e.key)) !e.repeat && now.choices[Number(e.key) - 1] && pick(now.choices[Number(e.key) - 1])
    else if (/^\d$/.test(e.key)) digit(e.key)
    else if (e.key === 'Backspace') back()
    else if (e.key === 'Enter' && phase === 'missed' && !e.repeat && !(e.target instanceof HTMLButtonElement)) next()
    else return
    e.preventDefault()
  }

  $effect(() => () => clearTimeout(timer))
</script>

<svelte:document onvisibilitychange={() => document.hidden && (away = true)} />

{#if answer}
  <div class="done" class:wraps={done.some((l) => l.tapped)}>
    {#each done as l (l.ask)}
      {#if l.tapped}
        {@const s = sentence(l.ask)}
        <span class="long">{s.before}{#if s.gap}<b>{l.state === 'left' ? '__' : inGap(l.answer, s.before)}</b>{s.after}{:else if l.state !== 'left'}: <b>{l.answer}</b>{/if}</span>
      {:else}
        <span class:off={l.state !== 'right'}>{l.ask} = {l.state === 'left' ? '' : l.answer}</span>
      {/if}
      <span class="how">{#if l.state === 'right'}✓{:else if l.state === 'wrong'}✗ {l.said}{:else if l.state === 'unknown'}skipped{:else}not reached{/if}</span>
      <span class="time">{l.time}</span>
    {/each}
  </div>
{:else if gone}<!-- Answered: the results are in their bubble. -->
{:else if asked.length}
  <button class="start" disabled={!live} onclick={start}>Quick drill · {asked.length} {asked.length === 1 ? 'question' : 'questions'}</button>
{:else}
  <p>{body}</p>
{/if}{#if open}
  <Popup label="Drill" status="{at + 1} of {queue.length}" close="Stop" onclose={finish} onkeydown={key}>
    <div class="drill">
    <div class="card" aria-live="polite">
      {#if phase === 'ready'}
        <p class="ask">Ready?</p>
      {:else if parts}
        {@const shown = phase === 'missed' ? now.answer : said}
        <p class="ask sentence" class:right={phase === 'right'}>{parts.before}{#if parts.gap}<span class:slot={phase === 'ask'} style:min-width="{phase === 'ask' ? parts.gap : 0}ch" class:fix={phase === 'missed'}>{phase === 'ask' ? '\u00a0' : inGap(shown, parts.before)}</span>{parts.after}{/if}</p>
        {#if !parts.gap}<p class="said small" class:right={phase === 'right'} class:missed={phase === 'missed'}>{shown || '\u00a0'}</p>{/if}
        <p class="note">{phase === 'missed' && said ? `You tapped ${said}` : parts.note || '\u00a0'}</p>
        {#if phase === 'missed' && spoken(now) && tutor.course?.kind === 'language'}
          <button class="hear" class:playing={tutor.playing === spoken(now)} onclick={() => tutor.say(spoken(now))}>Hear it</button>
        {/if}
      {:else}
        <p class="ask">{now.ask}</p>
        <p class="said" class:right={phase === 'right'} class:missed={phase === 'missed'}>{phase === 'missed' ? now.answer : said || '\u00a0'}</p>
        <p class="note">{phase === 'missed' && said ? `You said ${said}` : '\u00a0'}</p>
      {/if}
    </div>
    {#if phase === 'missed'}
      <button class="go" onclick={next}>Next</button>
    {:else if now?.choices}
      <div class="keys choices" style:grid-template-columns="repeat({columns}, 1fr)">
        {#each now.choices as c, i (c)}
          <button onpointerdown={(e) => (e.preventDefault(), pick(c))} onclick={(e) => e.detail === 0 && pick(c)}>{#if i < 9}<small>{i + 1}</small>{/if}{c}</button>
        {/each}
        <button class="word" onclick={() => phase === 'ask' && settle(null)}>Don't know</button>
      </div>
    {:else}
      <!-- Our own keys: a phone's keyboard takes time to open and covers half the screen. -->
      <div class="keys">
        {#each ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as d (d)}
          <button onpointerdown={(e) => (e.preventDefault(), digit(d))} onclick={(e) => e.detail === 0 && digit(d)}>{d}</button>
        {/each}
        <button class="word" onclick={() => phase === 'ask' && settle(null)}>Don't know</button>
        <button onpointerdown={(e) => (e.preventDefault(), digit('0'))} onclick={(e) => e.detail === 0 && digit('0')}>0</button>
        <button class="word" aria-label="Delete" onclick={back}>⌫</button>
      </div>
    {/if}
    </div>
  </Popup>
{/if}

<style>
  .start { margin: 10px 0 2px; padding: 10px 18px; border-radius: 999px; background: var(--accent); color: var(--bg-surface); font: inherit; font-size: 0.95rem; font-weight: 500; }
  .start:disabled { opacity: 0.4; cursor: default; }
  .done { white-space: nowrap; display: grid; grid-template-columns: auto 1fr auto; gap: 3px 10px; font-variant-numeric: tabular-nums; }
  .off { font-weight: 600; }
  .how, .time { color: var(--text-secondary); font-size: 0.88rem; align-self: center; }
  .time { text-align: end; }
  /* Sentences wrap; the marks and the times stay on the right. */
  .wraps { grid-template-columns: 1fr auto auto; }
  .long { white-space: normal; }
  .drill { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .card { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; font-variant-numeric: tabular-nums; }
  /* The chat's own paragraph spacing reaches in here, so ours is more specific. */
  .drill .card p { margin: 0; }
  .ask { font-size: 2.2rem; font-weight: 600; }
  .said { font-size: 2rem; line-height: 1.4; min-width: 3ch; text-align: center; border-bottom: 2px solid var(--accent); }
  .sentence { font-size: 1.6rem; line-height: 1.5; text-align: center; text-wrap: balance; }
  .slot { display: inline-block; border-bottom: 2px solid var(--accent); }
  .fix { color: var(--accent); }
  .small { font-size: 1.6rem; }
  .hear { margin-top: 6px; padding: 8px 16px; border-radius: 999px; background: var(--accent-soft); color: var(--accent); font: inherit; font-size: 0.95rem; }
  .hear.playing { opacity: 0.6; }
  .right { color: #1f8a4c; border-color: currentColor; }
  :global(.dark) .right { color: #5fd08f; }
  .missed { border-color: transparent; font-weight: 600; }
  .note { font-size: 0.9rem; line-height: 1.8; color: var(--text-secondary); }
  .keys { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .keys button { height: 54px; border-radius: 12px; background: var(--bg-hover); color: var(--text-primary); font: inherit; font-size: 1.4rem; touch-action: manipulation; }
  .keys button:active { background: var(--accent-soft); }
  .keys .word { font-size: 0.9rem; color: var(--text-secondary); }
  .choices button { position: relative; font-size: 1.15rem; line-height: 1.2; padding: 4px 8px; }
  .choices .word { grid-column: 1 / -1; font-size: 0.9rem; background: none; height: 40px; }
  .choices small { display: none; position: absolute; top: 5px; inset-inline-start: 8px; font-size: 0.7rem; color: var(--text-secondary); }
  @media (hover: hover) and (pointer: fine) { .choices small { display: block; } }
  .go { width: 100%; height: 54px; border-radius: 12px; background: var(--accent); color: var(--bg-surface); font: inherit; font-weight: 500; }
  /* A phone on its side: the question on the left, the keys on the right. */
  @media (max-height: 430px) and (orientation: landscape) {
    .drill { flex-direction: row; align-items: center; gap: 16px; }
    .keys, .go { flex: 1; }
    .keys button { height: min(54px, 17dvh); }
  }
</style>
