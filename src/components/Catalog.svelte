<script lang="ts">
  // The courses they aren't taking. One they've started before says when they
  // were last there and how far they got: that's all that sets it apart.
  import { tutor } from '../lib/tutor.svelte'
  import { account } from '../lib/account.svelte'
  import { router } from '../lib/router.svelte'
  import { ago } from '../lib/ago'

  $effect(() => {
    if (account.user) tutor.load()
  })

  const been = (code: string) => {
    const last = tutor.state?.last?.[code]
    if (!last) return null
    const p = tutor.state?.progress?.[code]
    return `Last lesson ${ago(last)}${p?.used ? ` \u00b7 ${p.used} of ${p.of} concepts` : ''}`
  }

  let taking = $state<string | null>(null)
  async function take(code: string) {
    taking = code
    try {
      await tutor.take(code)
      router.go(`/c/${code}`)
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e))
    } finally {
      taking = null
    }
  }
</script>

<div class="catalog">
  {#if !account.user}
    <p class="hint">Sign in first.</p>
  {:else if !tutor.state}
    <p class="hint">…</p>
  {:else if !tutor.catalog.length}
    <p class="hint">You're taking every course there is.</p>
  {:else}
    <ul>
      {#each tutor.catalog as c (c.code)}
        {@const line = been(c.code)}
        <li>
          <div class="about">
            <h3>{c.name}</h3>
            <p>{c.blurb}</p>
            {#if line}<p class="been">{line}</p>{/if}
          </div>
          <button class="take" disabled={!!taking} onclick={() => take(c.code)} aria-label="{line ? 'Continue' : 'Start'} {c.name}">{line ? 'Continue' : 'Start'}</button>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .catalog { max-width: 720px; margin: 0 auto; padding: 8px 18px 40px; }
  .hint { color: var(--text-secondary); text-align: center; line-height: 1.5; padding: 30px 10px; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--border); }
  li:last-child { border-bottom: none; }
  .about { min-width: 0; }
  h3 { margin: 0; font-size: 1rem; font-weight: 600; color: var(--text-primary); }
  p { margin: 3px 0 0; font-size: 0.88rem; line-height: 1.4; color: var(--text-secondary); }
  .been { color: var(--accent-text); font-size: 0.8rem; }
  .take { flex: none; min-width: 92px; padding: 9px 16px; border-radius: 20px; background: var(--accent-deep); color: #fff; font-size: 0.9rem; font-weight: 500; }
  .take:disabled { opacity: 0.45; }
</style>
